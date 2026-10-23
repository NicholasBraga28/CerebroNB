# Heredoc longo quebra no Bash

#licao · 2026-10-23

Primeira lição registrada por causa de [[Regra - Toda falha vira licao]], e é falha minha, não do projeto.

**Erro:** script com seis heredocs seguidos (`cat > arquivo <<'EOF'`) para criar as notas do cofre morreu com `unexpected EOF while looking for matching '` e não escreveu **nenhum** dos seis arquivos. O primeiro heredoc isolado, numa chamada anterior, tinha funcionado.

**Causa:** a chamada do Bash passa por um wrapper que altera o comando antes de o shell vê-lo — visível no eco de erro do PowerShell, que mostrou `... tch {} } };` antes do comando que eu escrevi. Com muitas linhas e muitos delimitadores, o texto chega deformado e o shell perde o pareamento de quotes. Não é problema do conteúdo das notas: nenhuma delas tinha apóstrofo solto.

**Regra:** arquivo de conteúdo vai pela ferramenta **Write**, não por heredoc. O Bash fica para o que é comando de verdade: `git`, `icacls`, `gh`, conferência. Heredoc só para uma coisa curta, de poucas linhas.

**Como conferir:** depois de qualquer escrita em lote, contar o que existe antes de seguir —

```
ls -1 *.md | wc -l
```

Se a contagem não bate com o que você mandou escrever, a escrita falhou em silêncio.

**Custo:** uma rodada inteira perdida e cinco minutos de diagnóstico no lugar errado — fui procurar apóstrofo no texto das notas antes de desconfiar do transporte.

## Ligações

[[Licao - PowerShell acha o bash do WSL primeiro]] — mesma família: o problema não estava no comando, estava em por onde ele passou.
