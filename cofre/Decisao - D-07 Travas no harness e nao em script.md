# D-07 — Travas no harness, não em script

#decisao · 2026-10-23

## Contexto

O Cérebro original tinha quatro scripts de trava: `travas-git.ps1`, `travas-push.ps1`, `travas-commit.ps1`, `travas-texto.ps1`.

## Decisão

As travas viram **hooks** em `.claude/settings.json` mais o `.git/hooks/pre-push`. Nenhum script de trava sobrevive.

## Motivo

Um script de trava só protege quem se lembra de chamá-lo. Um hook do `PreToolUse` roda no harness, antes da ferramenta, e o modelo não tem como contornar. Mesma garantia, um arquivo em vez de quatro, e imposta em vez de prometida.

## A camada dupla, que é deliberada

- **Política:** o hook do Claude Code. Vive no processo do coordenador.
- **Mecanismo:** o `pre-push` do git. Vive no repositório e vale até se a sessão for comprometida, ou se você der o push na mão.

Os dois, não um. Essa é a única duplicação que o CerebroNB mantém de propósito.

## Consequência

O mesmo mecanismo serviu depois para a autonomia: o [[Peca - Portao de revisao]] é hook, não instrução. Ver [[Decisao - D-04 Reversivel e automatico]].

## Ligações

[[Peca - Travas no harness]] · [[Regra - Push so com OK citando o hash]] · [[Regra - Nunca git add -A]]
