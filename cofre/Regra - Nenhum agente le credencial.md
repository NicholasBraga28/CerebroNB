# Nenhum agente lê credencial

#regra

Nenhum executor lê `.env*`, chave, token ou pasta de contas. O ambiente do processo filho é por **lista branca**, não por exclusão.

## Lista branca, e não lista negra

Exclusão é uma corrida que você perde: aparece uma variável nova, um caminho novo, um arquivo com outro nome. Lista branca erra para o lado de faltar permissão, que quebra alto e visível.

É a razão de o [[Peca - Despachante bracal]] existir mesmo sendo código a mais: o Claude Code não chama CLI externa com ambiente limpo por conta própria.

## Vale para quem

Todos: [[Agente - Gemini Pro auxiliar]], [[Agente - OmniRoute faixa bracal]] e qualquer executor futuro. Worktree própria, só leitura quando der, sem push.

## Ligações

[[Decisao - D-02 OmniRoute fora do caminho critico]] · [[Regra - Nunca git add -A]]
