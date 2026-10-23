# Travas no harness

#peca

O que eram quatro scripts no Cérebro original (`travas-git.ps1`, `travas-push.ps1`, `travas-commit.ps1`, `travas-texto.ps1`) virou um arquivo: `.claude/settings.json`.

## O que o `PreToolUse` em Bash barra

- `git push` → [[Regra - Push so com OK citando o hash]]
- `git add -A` e `git add .` → [[Regra - Nunca git add -A]]
- Leitura de `.env*`, chave, token → [[Regra - Nenhum agente le credencial]]
- `kubectl` que não seja `get`, `describe` ou `logs`

Mais a allowlist dos comandos de leitura (`git status`, `git diff`, `git log`, `ls`, `cat`) para parar de pedir permissão no que é inofensivo, e `cleanupPeriodDays` alto.

## Defesa em profundidade

O hook é **política** — vive no processo do Claude Code. O `.git/hooks/pre-push` é **mecanismo** — vive no git e vale até se a sessão for comprometida ou se você rodar o push na mão. Os dois, não um.

## O que nunca entra nessa lista

Nada de acessibilidade, validação em fronteira de confiança, tratamento de erro que evita perda de dado ou medida de segurança é simplificado para caber num diff menor. Ver [[Conceito - Acessibilidade]].

## Ligações

[[Decisao - D-07 Travas no harness e nao em script]] · [[Peca - Portao de revisao]] · [[Peca - Desenho do CerebroNB]]
