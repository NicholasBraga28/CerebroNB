# Braçal sem executores

#pendencia

O [[Peca - Despachante bracal]] existe e recusa despacho com credencial na árvore, mas não tem quem chamar: nem o Gemini CLI nem o OmniRoute estão instalados.

## O que falta

1. Instalar o Gemini CLI e entrar com a conta do Gemini Pro.
2. Instalar o OmniRoute.
3. Fazer o primeiro despacho **só de leitura** num repositório de brinquedo, conferir o `meta.json` e o Fechamento, e só depois liberar escrita.

## Por que o Cérebro precisa

O `CLAUDE.md` manda trabalho de volume para o braçal, para não gastar a cota do Claude Pro com o que não exige julgamento — é o motivo central da [[Decisao - D-01 Um plano Pro no lugar de quatro contas]] e da [[Decisao - D-02 OmniRoute fora do caminho critico]]. Sem executor, todo volume cai na cota do Claude. E o roteamento pelo histórico, que ficou do OpenJarvis na D-09, depende de rodadas do braçal para ter dado.

## Resolver manualmente

1. Gemini CLI: `npm install -g @google/gemini-cli`, depois rode `gemini` uma vez e entre com a sua conta Google — pelo login, não por chave de API.
2. OmniRoute: instale pelo npm seguindo o README de github.com/cheaper-inference/OmniRoute.
3. Confira que os dois respondem: `gemini --version` e `omniroute --version`.
4. Peça ao Claude: `/bracal` com uma tarefa só de leitura no `JAVA-CP-1.2` (por exemplo, "liste as classes e o que cada uma faz").

O `bracal.ps1` chama os dois pelo nome no `PATH`, com os argumentos da tabela `$Comandos`; se o primeiro despacho mostrar que algum argumento mudou, é ali que se ajusta.

## Como conferir

`execucoes/` ganha uma pasta com `meta.json` dizendo `saiu: 0` e `limpo: true` (não mexeu em nada), e o painel lateral mostra a rodada em "Execuções".

## Ligações

[[Agente - Gemini Pro auxiliar]] · [[Agente - OmniRoute faixa bracal]]
