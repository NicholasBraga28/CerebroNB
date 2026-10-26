"""revisar.py - reduz as transcrições do Claude Code a sinais para a revisão periódica.

Não usa IA: lê os .jsonl, deduplica, separa o que é do dono do que é do sistema,
agrupa erros e grava revisoes/<data>-sinais.md. Quem julga é a skill /revisar.

    python -I revisar.py                       desde a última revisão
    python -I revisar.py --todas               tudo o que achar
    python -I revisar.py --pastas DIR [DIR ...]  fontes extras
    python -I revisar.py --marcar              a hora da última geração vira "última revisão"
    python -I revisar.py --autoteste

Feito em Python, não em PowerShell: as transcrições têm linhas de centenas de
milhares de caracteres e o ConvertFrom-Json do 5.1 é lento e tem limite.
"""

import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import tempfile
from collections import Counter, defaultdict
from datetime import datetime, timezone

BASE = os.path.dirname(os.path.abspath(__file__))
PROJETOS = os.path.join(os.path.expanduser('~'), '.claude', 'projects')
# O Claude Code guarda transcrições e memória numa pasta com o nome de onde a sessão
# abre, trocando tudo o que não é letra ou número por '-': D:\CerebroNB -> D--CerebroNB.
# Derivado do lugar do script, para não envelhecer quando o projeto mudar de pasta.
NATIVO = os.path.join(PROJETOS, re.sub(r'[^A-Za-z0-9]', '-', BASE))
MEMORIA = os.path.join(NATIVO, 'memory')
REVISOES = os.path.join(BASE, 'revisoes')
MARCADOR = os.path.join(REVISOES, '.ultima')
PENDENTE = os.path.join(REVISOES, '.pendente')   # hora da última geração, até o --marcar
JANELA_DA_COPIA_MIN = 30

CORRECAO = re.compile(
    r'entendeu errado|\berrad[oa]s?\b|na verdade|n[aã]o (?:é|era|foi) isso|'
    r'j[aá] (?:falei|disse)|de novo|corrij|desfa[cçz]|desconsider', re.I)
INTERRUPCAO = '[Request interrupted by user'
BLOCO_SISTEMA = re.compile(r'<(system-reminder|local-command-caveat|command-[a-z]+)[^>]*>.*?</\1>', re.S)
COLADO = re.compile(r'<pasted_content[^>]*>(.*?)</pasted_content[^>]*>', re.S)
CAMINHO = re.compile(r"[A-Za-z]:\\[^\s'\"]+|/[^\s'\"]*/[^\s'\"]*|'[^']*[/\\][^']*'")


# ---------- leitura ----------

def textos_de(conteudo):
    if isinstance(conteudo, str):
        return [conteudo]
    if isinstance(conteudo, list):
        return [str(p.get('text') or '') for p in conteudo if isinstance(p, dict) and p.get('type') == 'text']
    return []


def conteudo_de(o):
    msg = o.get('message')
    return msg.get('content') if isinstance(msg, dict) else None


def _dt(ts):
    try:
        return datetime.fromisoformat(str(ts).replace('Z', '+00:00'))
    except ValueError:
        return None


def minutos_entre(a, b):
    da, db = _dt(a), _dt(b)
    try:
        return abs((db - da).total_seconds()) / 60
    except TypeError:   # sem data, ou uma com fuso e outra sem
        return float('inf')


def limpar_mensagem(texto):
    texto = BLOCO_SISTEMA.sub('', texto)
    texto = COLADO.sub(lambda m: f'[colado: {len(m.group(1))} caracteres]', texto)
    return ' '.join(texto.split())


def ler_linha(o, tronco, vistos, nomes, est):
    tipo = o.get('type')
    ts = str(o.get('timestamp') or '')
    sessao = str(o.get('sessionId') or tronco)[:8]

    # O fork copia o histórico da sessão-mãe: a mesma linha aparece em vários arquivos.
    chave = o.get('uuid') or (tipo, sessao, ts, o.get('operation'), str(o.get('content'))[:200])
    if chave in vistos:
        est['duplicadas'] += 1
        return []
    vistos.add(chave)
    saida = []

    if tipo == 'assistant':
        for p in conteudo_de(o) or []:
            if isinstance(p, dict) and p.get('type') == 'tool_use':
                nome = str(p.get('name') or '?')
                nomes[p.get('id')] = nome
                saida.append({'tipo': 'uso', 'ts': ts, 'sessao': sessao, 'nome': nome, 'entrada': p.get('input') or {}})

    elif tipo == 'queue-operation':
        # Mensagem mandada com o turno rodando: 'enqueue' quando entra na fila, 'remove'
        # quando é entregue. A que leva imagem só tem o 'remove'.
        texto = '\n'.join(textos_de(o.get('content')))
        if o.get('operation') in ('enqueue', 'remove') and texto.strip() and not texto.lstrip().startswith('<'):
            saida.append({'tipo': 'dono', 'via': 'fila', 'op': o.get('operation'), 'ts': ts, 'sessao': sessao, 'texto': texto})

    elif tipo == 'user':
        conteudo = conteudo_de(o)
        textos = textos_de(conteudo)
        origem = o.get('origin')
        humano = isinstance(origem, dict) and origem.get('kind') == 'human'
        if any(INTERRUPCAO in t for t in textos):
            saida.append({'tipo': 'interrupcao', 'ts': ts, 'sessao': sessao})
        elif humano:
            texto = '\n'.join(textos)
            if texto.strip():
                saida.append({'tipo': 'dono', 'via': 'turno', 'ts': ts, 'sessao': sessao, 'texto': texto})
        if isinstance(conteudo, list):
            for p in conteudo:
                if isinstance(p, dict) and p.get('type') == 'tool_result':
                    bruto = p.get('content')
                    texto = bruto if isinstance(bruto, str) else '\n'.join(textos_de(bruto))
                    saida.append({'tipo': 'resultado', 'ts': ts, 'sessao': sessao,
                                  'nome': nomes.get(p.get('tool_use_id'), '?'),
                                  'texto': texto, 'erro': bool(p.get('is_error'))})
    return saida


def eventos(arquivos, desde=''):
    """Devolve (eventos, estatisticas). Evento: dict com tipo, ts, sessao e o resto."""
    vistos = set()
    nomes = {}
    saida = []
    est = Counter()
    for arq in arquivos:
        est['arquivos'] += 1
        tronco = os.path.splitext(os.path.basename(arq))[0]
        with open(arq, encoding='utf-8', errors='replace') as h:
            for linha in h:
                est['linhas'] += 1
                try:
                    o = json.loads(linha)
                except ValueError:
                    est['invalidas'] += 1
                    continue
                if not isinstance(o, dict):
                    continue
                try:
                    saida += ler_linha(o, tronco, vistos, nomes, est)
                except (TypeError, AttributeError):
                    # campo com tipo inesperado: pula a linha, a revisão segue
                    est['invalidas'] += 1

    if desde:
        antes = len(saida)
        saida = [e for e in saida if e['ts'] >= desde]
        est['antes_do_marcador'] = antes - len(saida)
    saida.sort(key=lambda e: e['ts'])
    return saida, est


# ---------- sinais ----------

def mensagens_do_dono(evs):
    """Só se descartam as cópias de uma mesma mensagem: a entrega ('remove') de uma que
    entrou na fila, e a volta dela como turno normal logo depois. Mensagem repetida de
    verdade — o dono dizendo "não era isso" duas vezes, ou reenviando depois de parar o
    turno — fica, com a marca de interrupção na mensagem certa."""
    interrompida = defaultdict(bool)
    na_fila = Counter()
    pode_voltar = defaultdict(list)   # horários de mensagens da fila que podem reaparecer como turno
    msgs = []
    for e in evs:
        if e['tipo'] == 'interrupcao':
            interrompida[e['sessao']] = True
            continue
        if e['tipo'] != 'dono':
            continue
        texto = limpar_mensagem(e['texto'])
        if not texto:
            continue
        k = (e['sessao'], texto)
        if e.get('via') == 'fila':
            if e.get('op') == 'remove' and na_fila[k]:
                na_fila[k] -= 1
                continue
            if e.get('op') == 'enqueue':
                na_fila[k] += 1
            pode_voltar[k].append(e['ts'])
        else:
            # ponytail: cópia é "mesmo texto, mesma sessão, até 30 min depois da fila";
            # se o Claude Code passar a marcar a origem da cópia, trocar por essa marca.
            pode_voltar[k] = [t for t in pode_voltar[k] if minutos_entre(t, e['ts']) <= JANELA_DA_COPIA_MIN]
            if pode_voltar[k]:
                pode_voltar[k].pop(0)
                continue
        msgs.append({'ts': e['ts'], 'sessao': e['sessao'], 'texto': texto,
                     'correcao': bool(CORRECAO.search(texto)),
                     'apos_interrupcao': interrompida[e['sessao']]})
        interrompida[e['sessao']] = False
    return msgs


PALAVRA_DE_ERRO = re.compile(
    r"error|erro\b|denied|negad|not found|cannot|can't|fatal|exception|exce[cç][aã]o|falh|inv[aá]lid|"
    r"EPERM|EACCES|unexpected|not permitted|blocked|correspondem|unauthorized|traceback|"
    r"no such file|n[aã]o encontrad", re.I)


def assinatura_do_erro(texto):
    linhas = [l.strip() for l in texto.replace('<tool_use_error>', '').replace('</tool_use_error>', '').splitlines()]
    linhas = [l for l in linhas if l and not re.fullmatch(r'Exit code \d+', l)]
    # Em script de diagnóstico a primeira linha é eco do próprio script; vale a que parece erro.
    primeira = next((l for l in linhas if PALAVRA_DE_ERRO.search(l)), linhas[0] if linhas else '(vazio)')
    primeira = CAMINHO.sub('<caminho>', primeira)
    primeira = re.sub(r'\d+', '#', primeira)
    return primeira[:100]


def erros_agrupados(evs):
    grupos = {}
    for e in evs:
        if e['tipo'] != 'resultado' or not e['erro']:
            continue
        chave = (e['nome'], assinatura_do_erro(e['texto']))
        g = grupos.setdefault(chave, {'ferramenta': e['nome'], 'assinatura': chave[1], 'vezes': 0,
                                      'primeiro': e['ts'], 'ultimo': e['ts'], 'sessoes': set(),
                                      'amostra': ' '.join(e['texto'].split())[:220]})
        g['vezes'] += 1
        g['ultimo'] = e['ts']
        g['sessoes'].add(e['sessao'])
    return sorted(grupos.values(), key=lambda g: -g['vezes'])


def perguntas_ao_dono(evs):
    saida = []
    for e in evs:
        if e['tipo'] != 'uso':
            continue
        entrada = e['entrada'] if isinstance(e['entrada'], dict) else {}
        if e['nome'] == 'AskUserQuestion':
            for q in entrada.get('questions') or []:
                if isinstance(q, dict) and q.get('question'):
                    saida.append({'ts': e['ts'], 'sessao': e['sessao'], 'texto': q['question'], 'via': 'pergunta'})
        elif e['nome'].endswith('wrap_up') and entrada.get('ask'):
            saida.append({'ts': e['ts'], 'sessao': e['sessao'], 'texto': entrada['ask'], 'via': 'fim de turno'})
    return saida


def saidas_grandes(evs, n=8):
    rs = [e for e in evs if e['tipo'] == 'resultado']
    rs.sort(key=lambda e: -len(e['texto']))
    return [{'ts': e['ts'], 'sessao': e['sessao'], 'nome': e['nome'], 'tamanho': len(e['texto'])} for e in rs[:n]]


def ler_estado(caminho):
    secoes = defaultdict(list)
    desistencias = []
    if not os.path.exists(caminho):
        return secoes, desistencias
    atual = None
    with open(caminho, encoding='utf-8') as h:
        for l in h:
            # O portão anexa esta linha no fim do arquivo: ela não é item de seção nenhuma.
            if 'portao desistiu' in l:
                desistencias.append(l.strip())
            elif l.startswith('## '):
                atual = l[3:].strip()
            elif atual and re.match(r'\s*[-*]\s+', l):
                secoes[atual].append(re.sub(r'^\s*[-*]\s+', '', l).strip())
    return secoes, desistencias


def ler_bracal(pasta):
    c = Counter()
    for d in glob.glob(os.path.join(pasta, '*')):
        if not os.path.isdir(d):
            continue
        partes = os.path.basename(d).split('-')
        executor = partes[2] if len(partes) >= 3 else '?'
        meta = os.path.join(d, 'meta.json')
        if not os.path.exists(meta):
            c[(executor, 'sem meta.json')] += 1
            continue
        try:
            m = json.load(open(meta, encoding='utf-8-sig'))
        except ValueError:
            c[(executor, 'meta ilegível')] += 1
            continue
        saiu = str(m.get('saiu'))
        c[(m.get('executor') or executor, 'ok' if saiu == '0' else 'timeout' if saiu == 'timeout' else 'falhou')] += 1
    return c


def ler_falhas_bracal(caminho, desde=''):
    """Despachos do braçal que falharam (bracal.ps1 grava uma linha por falha): a tarefa
    voltou para o coordenador, e cada falha é candidata a lição."""
    try:
        linhas = open(caminho, encoding='utf-8-sig').read().splitlines()
    except OSError:
        return []
    falhas = []
    for l in linhas:
        try:
            f = json.loads(l.lstrip('﻿'))
        except ValueError:
            continue
        if isinstance(f, dict) and str(f.get('quando', '')) >= desde:
            falhas.append(f)
    return falhas


def ler_avaliacoes(caminho, desde=''):
    """O que o dono disse no painel sobre o fim de cada turno, contra o que o Cérebro
    tinha julgado (mod cerebro, hooks/avaliar.ts). Vale a última palavra por turno, e só
    o que veio depois da revisão anterior (as duas datas são ISO em UTC)."""
    ultima = {}
    try:
        linhas = open(caminho, encoding='utf-8').read().splitlines()
    except OSError:
        return []
    for l in linhas:
        try:
            a = json.loads(l)
        except ValueError:
            continue
        if isinstance(a, dict) and a.get('turnId'):
            ultima[a['turnId']] = a
    return [a for a in ultima.values() if str(a.get('quando', '')) >= desde]


def criada_em(f):
    """Quando a lição nasceu, não quando foi editada: "erro anterior à lição não conta"
    depende disso. No cofre, o primeiro commit; fora do git, a data de criação do arquivo."""
    try:
        r = subprocess.run(['git', '-C', BASE, 'log', '--diff-filter=A', '--format=%ct', '-1', '--', f],
                           capture_output=True, text=True, timeout=10)
        if r.returncode == 0 and r.stdout.strip():
            return int(r.stdout.strip())
    except (OSError, subprocess.SubprocessError, ValueError):
        pass
    st = os.stat(f)
    return getattr(st, 'st_birthtime', st.st_ctime)   # no Windows, st_ctime é a criação


def ler_licoes():
    licoes = []
    for f in glob.glob(os.path.join(MEMORIA, '*.md')):
        if os.path.basename(f) == 'MEMORY.md':
            continue
        texto = open(f, encoding='utf-8').read()
        m = re.search(r'^description:\s*(.+)$', texto, re.M)
        licoes.append({'onde': 'memória', 'nome': os.path.basename(f)[:-3],
                       'resumo': m.group(1).strip() if m else '', 'data': criada_em(f)})
    for f in glob.glob(os.path.join(BASE, 'cofre', 'Licao - *.md')):
        texto = open(f, encoding='utf-8').read()
        m = re.search(r'^#\s+(.+)$', texto, re.M)
        licoes.append({'onde': 'cofre', 'nome': os.path.basename(f)[:-3],
                       'resumo': m.group(1).strip() if m else '', 'data': criada_em(f)})
    return sorted(licoes, key=lambda x: x['data'])


# ---------- saída ----------

def hora(ts):
    try:
        return datetime.fromisoformat(ts.replace('Z', '+00:00')).astimezone().strftime('%d/%m %H:%M')
    except ValueError:
        return ts or '?'


def ev(x):
    return f"`{x['sessao']} {hora(x['ts'])}`"


def montar(arquivos, desde):
    evs, est = eventos(arquivos, desde)
    return {
        'arquivos': arquivos, 'desde': desde, 'est': est,
        'sessoes': sorted({e['sessao'] for e in evs}),
        'periodo': (evs[0]['ts'], evs[-1]['ts']) if evs else ('', ''),
        'msgs': mensagens_do_dono(evs),
        'erros': erros_agrupados(evs),
        'perguntas': perguntas_ao_dono(evs),
        'grandes': saidas_grandes(evs),
        'estado': ler_estado(os.path.join(BASE, 'ESTADO.md')),
        'bracal': ler_bracal(os.path.join(BASE, 'execucoes')),
        'bracal_falhas': ler_falhas_bracal(os.path.join(BASE, 'aprendizado', 'bracal-falhas.jsonl'), desde),
        'licoes': ler_licoes(),
        'avaliacoes': ler_avaliacoes(os.path.join(BASE, 'aprendizado', 'avaliacoes.jsonl'), desde),
    }


def renderizar(s):
    est = s['est']
    L = [f"# Sinais para a revisão — {datetime.now().strftime('%Y-%m-%d %H:%M')}", '',
         'Gerado pelo `revisar.py`, sem IA. Evidência = sessão e horário. Quem julga é a skill `/revisar`.', '',
         '## Fontes', '',
         f"- **{est['arquivos']} arquivos**, {est['linhas']} linhas, **{est['duplicadas']} duplicadas puladas** (cópias de fork), {est['invalidas']} ilegíveis",
         f"- Sessões: {', '.join(s['sessoes']) or 'nenhuma'}",
         f"- Período: {hora(s['periodo'][0])} a {hora(s['periodo'][1])}",
         f"- Desde: {s['desde'] or 'o começo (sem marcador ou --todas)'}" +
         (f" — {est['antes_do_marcador']} eventos anteriores ignorados" if est.get('antes_do_marcador') else '')]
    L += [f'  - `{a}`' for a in s['arquivos']]

    msgs = s['msgs']
    L += ['', f"## Suas mensagens — {len(msgs)}, {sum(m['correcao'] for m in msgs)} com cara de correção", '',
          '`[correção?]` é palpite por regex — a maioria das correções não usa essas palavras, leia todas. '
          '`[após interrupção]` é mensagem mandada logo depois de você parar o turno.', '']
    for m in msgs:
        marcas = ''.join(['[correção?] ' if m['correcao'] else '', '[após interrupção] ' if m['apos_interrupcao'] else ''])
        texto = m['texto'] if len(m['texto']) <= 300 else m['texto'][:297] + '...'
        L.append(f"- {ev(m)} {marcas}{texto}")

    L += ['', f"## Erros de ferramenta — {sum(g['vezes'] for g in s['erros'])} em {len(s['erros'])} grupos", '',
          'Agrupados por ferramenta + primeira linha com caminhos e números mascarados. A mesma causa pode aparecer em grupos diferentes, com mensagens diferentes.', '']
    for g in s['erros']:
        L.append(f"- **{g['vezes']}×** `{g['ferramenta']}` — {g['assinatura']}")
        L.append(f"  - de {hora(g['primeiro'])} a {hora(g['ultimo'])}, sessões {', '.join(sorted(g['sessoes']))}")
        L.append(f"  - amostra: {g['amostra']}")

    L += ['', f"## Lições que já existem — {len(s['licoes'])}", '',
          'Para cruzar com os erros: erro que voltou **depois** da lição existir é lição que não funcionou.', '']
    for x in s['licoes']:
        L.append(f"- {x['onde']} · `{x['nome']}` · {datetime.fromtimestamp(x['data']).strftime('%d/%m %H:%M')} — {x['resumo']}")

    L += ['', f"## Perguntas feitas a você — {len(s['perguntas'])}", '']
    L += [f"- {ev(p)} ({p['via']}) {p['texto']}" for p in s['perguntas']] or ['- nenhuma']

    L += ['', '## Saídas de ferramenta maiores', '', 'Candidatas a violar *contexto é dinheiro*.', '']
    L += [f"- {ev(g)} `{g['nome']}` — {g['tamanho']:,} caracteres".replace(',', '.') for g in s['grandes']] or ['- nenhuma']

    secoes, desist = s['estado']
    def secao(prefixo):
        for k, v in secoes.items():
            if k.lower().startswith(prefixo):
                return v
        return []
    sups, pends = secao('suposi'), secao('pend')
    L += ['', '## Estado (ESTADO.md)', '', f'**Suposições ({len(sups)}, teto 5):**', '']
    L += [f'- {x}' for x in sups] or ['- nenhuma']
    L += ['', f'**Pendências ({len(pends)}):**', '']
    L += [f'- {x}' for x in pends] or ['- nenhuma']
    L += ['', f'**Portão desistiu:** {len(desist)} vez(es)'] + [f'- {x}' for x in desist]

    L += ['', '## Braçal', '']
    L += [f'- `{ex}` {res}: {n}' for (ex, res), n in sorted(s['bracal'].items())] or ['- nenhuma rodada ainda — sem dados para propor roteamento']
    falhas = s.get('bracal_falhas', [])
    if falhas:
        L += ['', f'**Falhas do braçal:** {len(falhas)} — a tarefa voltou para o coordenador; cada uma é candidata a lição (erro, causa, regra, como conferir).', '']
        L += [f"- {hora(f.get('quando', ''))} `{f.get('executor')}` saiu {f.get('saiu')} em {f.get('minutos')} min — {limpar_mensagem(str(f.get('erro', '')))[:300]}"
              for f in falhas]

    av = s.get('avaliacoes', [])
    discorda = [a for a in av if a.get('dono') != a.get('automatico')]
    L += ['', f'## Fim de turno: o Cérebro contra você — acertou {len(av) - len(discorda)} de {len(av)}', '',
          'Cada discordância é candidata a ajustar a regra de avaliação (`mods/cerebro/hooks/avaliar.ts`, nível `review`).', '']
    L += [f"- {hora(a.get('quando', ''))} o Cérebro disse **{a.get('automatico')}**, você disse **{a.get('dono')}** — {limpar_mensagem(str(a.get('pedido', '')))}"
          for a in discorda] or ['- nenhuma discordância' if av else '- nenhuma avaliação ainda']
    return '\n'.join(L) + '\n'


def marcar(pendente=PENDENTE, marcador=MARCADOR):
    """A hora da última geração de sinais vira a última revisão. Sem geração, recusa:
    marcar sem ter lido pularia tudo o que aconteceu desde a revisão anterior."""
    if not os.path.exists(pendente):
        return None
    gerado = open(pendente, encoding='utf-8').read().strip()
    with open(marcador, 'w', encoding='utf-8') as h:
        h.write(gerado + '\n')
    os.remove(pendente)
    return gerado


def destino_livre(pasta, agora):
    """revisoes/<data>-sinais.md; se já existe, <data>-<HHMM>-sinais.md. Nunca sobrescreve
    o arquivo que as propostas de uma revisão anterior citam."""
    caminho = os.path.join(pasta, agora.strftime('%Y-%m-%d') + '-sinais.md')
    n = 1
    while os.path.exists(caminho):
        n += 1
        sufixo = agora.strftime('%Y-%m-%d-%H%M') + ('' if n == 2 else f'-{n - 1}')
        caminho = os.path.join(pasta, sufixo + '-sinais.md')
    return caminho


def fontes(extras, autoteste_dir=None):
    pastas = [autoteste_dir] if autoteste_dir else [os.path.join(BASE, 'conversas'), NATIVO] + (extras or [])
    arquivos = []
    for p in pastas:
        arquivos += sorted(glob.glob(os.path.join(p, '*.jsonl')))
    return arquivos


# ---------- autoteste ----------

def autoteste():
    d = tempfile.mkdtemp(prefix='revisar-')
    try:
        def u(uid, ts, conteudo, origem=None, sess='aaaa1111'):
            return {'type': 'user', 'uuid': uid, 'sessionId': sess, 'timestamp': ts, 'origin': origem,
                    'message': {'role': 'user', 'content': conteudo}}

        def uso(uid, ts, tid, nome, entrada=None, sess='aaaa1111'):
            return {'type': 'assistant', 'uuid': uid, 'sessionId': sess, 'timestamp': ts,
                    'message': {'content': [{'type': 'tool_use', 'id': tid, 'name': nome, 'input': entrada or {}}]}}

        def res(uid, ts, tid, texto, erro=False, sess='aaaa1111'):
            return u(uid, ts, [{'type': 'tool_result', 'tool_use_id': tid, 'content': texto, 'is_error': erro}], sess=sess)

        humano = {'kind': 'human'}
        a = [
            u('u1', '2026-10-23T10:00:00.000Z', 'faça X', humano),
            uso('a1', '2026-10-23T10:00:01.000Z', 't1', 'Bash'),
            res('r1', '2026-10-23T10:00:02.000Z', 't1', "Exit code 1\nmkdir: cannot create directory '/d/x': Permission denied", True),
            uso('a2', '2026-10-23T10:00:03.000Z', 't2', 'Bash'),
            res('r2', '2026-10-23T10:00:04.000Z', 't2', "Exit code 2\nmkdir: cannot create directory '/d/outro/y': Permission denied", True),
            u('u2', '2026-10-23T10:00:05.000Z', [{'type': 'text', 'text': '[Request interrupted by user]'}]),
            u('u3', '2026-10-23T10:00:06.000Z', '<system-reminder>lixo</system-reminder>você entendeu errado, é Y', humano),
            u('u4', '2026-10-23T10:00:07.000Z', '<system-reminder>só sistema</system-reminder>'),
            uso('a3', '2026-10-23T10:00:08.000Z', 't3', 'AskUserQuestion', {'questions': [{'question': 'Onde grava?'}]}),
            res('r3', '2026-10-23T10:00:09.000Z', 't3', 'x' * 5000),
            {'type': 'queue-operation', 'operation': 'enqueue', 'sessionId': 'aaaa1111', 'timestamp': '2026-10-23T10:00:10.000Z', 'content': 'mensagem no meio'},
            {'type': 'queue-operation', 'operation': 'remove', 'sessionId': 'aaaa1111', 'timestamp': '2026-10-23T10:00:11.000Z', 'content': 'mensagem no meio'},
            {'type': 'queue-operation', 'operation': 'enqueue', 'sessionId': 'aaaa1111', 'timestamp': '2026-10-23T10:00:12.000Z', 'content': '<task-notification>x</task-notification>'},
            {'type': 'api-request-blob', 'uuid': 'b1', 'timestamp': '2026-10-23T10:00:13.000Z'},
            # mensagem com imagem no meio do turno: só 'remove', conteúdo em partes
            {'type': 'queue-operation', 'operation': 'remove', 'sessionId': 'aaaa1111', 'timestamp': '2026-10-23T10:00:14.000Z',
             'content': [{'type': 'image'}, {'type': 'text', 'text': 'olha essa imagem'}]},
            # erro cuja primeira linha é eco de script: tem que cair no mesmo grupo dos outros dois
            uso('a4', '2026-10-23T10:00:15.000Z', 't4', 'Bash'),
            res('r4', '2026-10-23T10:00:16.000Z', 't4', "Exit code 1\n=== passo 3 ===\nmkdir: cannot create directory '/d/z': Permission denied", True),
        ]
        fork = a[:3] + [u('u9', '2026-10-23T11:00:00.000Z', 'outra coisa', humano, sess='bbbb2222')]
        with open(os.path.join(d, 'a.jsonl'), 'w', encoding='utf-8') as h:
            h.write('\n'.join(json.dumps(x, ensure_ascii=False) for x in a) + '\nisto não é json\n')
        with open(os.path.join(d, 'b.jsonl'), 'w', encoding='utf-8') as h:
            h.write('\n'.join(json.dumps(x, ensure_ascii=False) for x in fork) + '\n')

        s = montar(fontes(None, autoteste_dir=d), '')
        est = s['est']
        assert est['arquivos'] == 2, est
        assert est['duplicadas'] == 3, est
        assert est['invalidas'] == 1, est

        textos = [m['texto'] for m in s['msgs']]
        assert textos == ['faça X', 'você entendeu errado, é Y', 'mensagem no meio', 'olha essa imagem', 'outra coisa'], textos
        corr = [m for m in s['msgs'] if m['correcao']]
        assert len(corr) == 1 and corr[0]['apos_interrupcao'], corr
        assert not s['msgs'][2]['apos_interrupcao'], s['msgs'][2]

        assert len(s['erros']) == 1 and s['erros'][0]['vezes'] == 3, s['erros']
        assert s['erros'][0]['ferramenta'] == 'Bash', s['erros']
        assert [p['texto'] for p in s['perguntas']] == ['Onde grava?'], s['perguntas']
        assert s['grandes'][0]['tamanho'] == 5000 and s['grandes'][0]['nome'] == 'AskUserQuestion', s['grandes']
        assert sorted(s['sessoes']) == ['aaaa1111', 'bbbb2222'], s['sessoes']

        md = renderizar(s)
        assert '**3×** `Bash`' in md and '[correção?] [após interrupção]' in md, md

        s2 = montar(fontes(None, autoteste_dir=d), '2026-10-23T10:30:00.000Z')
        assert [m['texto'] for m in s2['msgs']] == ['outra coisa'], s2['msgs']

        # Dedup: só cópia de uma mesma mensagem sai; repetição e reenvio de verdade ficam.
        d2 = os.path.join(d, 'dedup')
        os.makedirs(d2)
        casos = [
            u('n1', '2026-10-23T08:00:00.000Z', 'não era isso', humano),
            u('n2', '2026-10-23T10:00:00.000Z', 'não era isso', humano),        # 2 h depois: fica
            u('c1', '2026-10-23T10:10:00.000Z', 'continua', humano),
            u('c2', '2026-10-23T10:11:00.000Z', [{'type': 'text', 'text': '[Request interrupted by user]'}]),
            u('c3', '2026-10-23T10:12:00.000Z', 'continua', humano),            # reenvio: fica, marcado
            {'type': 'queue-operation', 'operation': 'enqueue', 'sessionId': 'aaaa1111',
             'timestamp': '2026-10-23T10:20:00.000Z', 'content': 'x'},
            u('x1', '2026-10-23T10:21:00.000Z', 'x', humano),                   # cópia da fila: sai
            # tipos estranhos não derrubam a leitura
            {'type': 'assistant', 'uuid': 'i1', 'sessionId': 'aaaa1111', 'timestamp': '2026-10-23T10:30:00.000Z',
             'message': 'texto solto'},
            u('i2', '2026-10-23T10:31:00.000Z', [{'type': 'text', 'text': None}], humano),
            {'type': 'user', 'uuid': ['nao', 'hashavel'], 'timestamp': '2026-10-23T10:32:00.000Z'},
        ]
        with open(os.path.join(d2, 'c.jsonl'), 'w', encoding='utf-8') as h:
            h.write('\n'.join(json.dumps(x, ensure_ascii=False) for x in casos) + '\n')
        s3 = montar(fontes(None, autoteste_dir=d2), '')
        textos = [m['texto'] for m in s3['msgs']]
        assert textos == ['não era isso', 'não era isso', 'continua', 'continua', 'x'], textos
        assert [m['apos_interrupcao'] for m in s3['msgs']] == [False, False, False, True, False], s3['msgs']
        assert s3['est']['invalidas'] == 1, s3['est']

        # --marcar só marca o que foi gerado
        assert marcar(os.path.join(d, 'sem-pendente'), os.path.join(d, 'marc')) is None
        assert not os.path.exists(os.path.join(d, 'marc'))
        with open(os.path.join(d, 'pend'), 'w', encoding='utf-8') as h:
            h.write('2026-10-23T09:00:00.000Z\n')
        assert marcar(os.path.join(d, 'pend'), os.path.join(d, 'marc')) == '2026-10-23T09:00:00.000Z'
        assert open(os.path.join(d, 'marc'), encoding='utf-8').read().strip() == '2026-10-23T09:00:00.000Z'
        assert not os.path.exists(os.path.join(d, 'pend'))

        # segunda geração no mesmo dia não sobrescreve
        quando = datetime(2026, 10, 23, 14, 5)
        primeiro = destino_livre(d, quando)
        assert primeiro.endswith('2026-10-23-sinais.md'), primeiro
        open(primeiro, 'w').close()
        segundo = destino_livre(d, quando)
        assert segundo.endswith('2026-10-23-1405-sinais.md'), segundo
        open(segundo, 'w').close()
        assert destino_livre(d, quando).endswith('2026-10-23-1405-2-sinais.md')

        # avaliações do painel: vale a última palavra por turno; linha quebrada não derruba
        av = os.path.join(d, 'avaliacoes.jsonl')
        with open(av, 'w', encoding='utf-8') as h:
            h.write(json.dumps({'turnId': 't1', 'dono': 'polir', 'automatico': 'satisfatoria'}) + '\n')
            h.write('quebrada\n')
            h.write(json.dumps({'turnId': 't1', 'dono': 'satisfatoria', 'automatico': 'satisfatoria'}) + '\n')
            h.write(json.dumps({'turnId': 't2', 'dono': 'polir', 'automatico': 'satisfatoria', 'pedido': 'x',
                                'quando': '2026-10-26T10:00:00.000Z'}) + '\n')
        lidas = ler_avaliacoes(av)
        assert len(lidas) == 2 and [a['dono'] for a in lidas] == ['satisfatoria', 'polir'], lidas
        # só o que veio depois da revisão anterior
        assert [a['turnId'] for a in ler_avaliacoes(av, '2026-10-26T09:00:00.000Z')] == ['t2']
        assert ler_avaliacoes(av, '2026-10-26T11:00:00.000Z') == []

        # falhas do braçal: o PowerShell grava com BOM; filtra por desde e entra nos sinais
        bf = os.path.join(d, 'bracal-falhas.jsonl')
        with open(bf, 'w', encoding='utf-8-sig') as h:
            h.write(json.dumps({'quando': '2026-10-26T08:00:00.000Z', 'executor': 'omniroute', 'saiu': 1}) + '\n')
            h.write(json.dumps({'quando': '2026-10-26T12:00:00.000Z', 'executor': 'omniroute', 'saiu': 'timeout',
                                'minutos': 20, 'erro': 'combo bracal: todos os modelos sem cota'}) + '\n')
        fb = ler_falhas_bracal(bf, '2026-10-26T09:00:00.000Z')
        assert [f['saiu'] for f in fb] == ['timeout'], fb
        md3 = renderizar({**s, 'bracal_falhas': fb})
        assert 'Falhas do braçal:** 1' in md3 and 'todos os modelos sem cota' in md3, md3[-600:]
        assert ler_avaliacoes(os.path.join(d, 'nao-existe.jsonl')) == []
        md2 = renderizar({**s, 'avaliacoes': lidas})
        assert 'acertou 1 de 2' in md2 and 'você disse **polir**' in md2, md2[-400:]
        print('autoteste ok')
    finally:
        shutil.rmtree(d, ignore_errors=True)


# ---------- principal ----------

def main():
    ap = argparse.ArgumentParser(description='Reduz transcrições a sinais para a revisão periódica.')
    ap.add_argument('--todas', action='store_true', help='ignora o marcador da última revisão')
    ap.add_argument('--pastas', nargs='*', default=[], help='pastas extras com .jsonl')
    ap.add_argument('--marcar', action='store_true',
                    help='a hora da última geração de sinais vira a última revisão')
    ap.add_argument('--autoteste', action='store_true')
    a = ap.parse_args()

    if a.autoteste:
        return autoteste()

    os.makedirs(REVISOES, exist_ok=True)
    if a.marcar:
        gerado = marcar()
        if gerado is None:
            print('nada para marcar: gere os sinais antes (python -I revisar.py). '
                  'Marcar sem ter lido pularia tudo desde a revisão anterior.')
            raise SystemExit(1)
        print('marcador:', gerado)
        return

    desde = ''
    if not a.todas and os.path.exists(MARCADOR):
        desde = open(MARCADOR, encoding='utf-8').read().strip()

    arquivos = fontes(a.pastas)
    if not arquivos:
        # Zero fontes é erro, não revisão vazia: quase sempre é caminho errado.
        print('nenhuma transcrição encontrada. Fontes: conversas/, ' + NATIVO + ' e --pastas.')
        raise SystemExit(1)
    # A hora é tomada antes de ler: o que acontecer durante a leitura entra na próxima revisão.
    gerado = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
    s = montar(arquivos, desde)
    destino = destino_livre(REVISOES, datetime.now())
    with open(destino, 'w', encoding='utf-8') as h:
        h.write(renderizar(s))
    with open(PENDENTE, 'w', encoding='utf-8') as h:
        h.write(gerado + '\n')
    est = s['est']
    print(f"{est['arquivos']} arquivos, {est['duplicadas']} duplicadas puladas, {len(s['msgs'])} mensagens suas, "
          f"{sum(g['vezes'] for g in s['erros'])} erros em {len(s['erros'])} grupos -> {destino}")


if __name__ == '__main__':
    main()
