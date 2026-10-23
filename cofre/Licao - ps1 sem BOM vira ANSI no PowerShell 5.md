# .ps1 sem BOM vira ANSI no PowerShell 5

#licao · 2026-10-23

Achada ao escrever o `painel.ps1`, mas o defeito já estava em produção no `testar.ps1`. Falha minha — [[Regra - Toda falha vira licao]].

**Erro:** o padrão de falhas do `testar.ps1` incluía os símbolos que o Jest usa para teste reprovado — `✕`, `✗`, `×`. Eles **nunca casavam**. Teste de bancada: um `.ps1` com `'✕'` reportou comprimento 3 e primeiro código 226, quando o certo é 1 e 10005.

**Causa:** o Windows PowerShell 5.1 lê `.ps1` **sem BOM** na página de código ANSI do sistema (Windows-1252), não em UTF-8. O `✕` em UTF-8 são três bytes, `E2 9C 95`, que em 1252 viram `â`, `œ`, `•`. O padrão procurava esses três caracteres soltos, que nenhum runner imprime. Não quebrou nada visível — só deixou de pegar o que devia, que é o pior tipo de defeito em ferramenta de teste.

O agravante: os arquivos que eu escrevo saem em UTF-8 sem BOM, e todos os ganchos do CerebroNB chamam `powershell`, que é o 5.1.

**Regra:** `.ps1` do CerebroNB é **só ASCII**. Caractere fora do ASCII entra por código — `[char]0x2715` — ou mora em outro arquivo (HTML, Markdown) que é lido com encoding explícito. Os acentos do painel ficam no `index.html` por isso.

**Como conferir:**

```powershell
Get-ChildItem *.ps1 | ForEach-Object { $n = ([IO.File]::ReadAllBytes($_.FullName) | Where-Object { $_ -gt 127 }).Count; "$($_.Name): $n" }
```

Qualquer arquivo com contagem acima de zero tem o defeito, a menos que comece com BOM.

**Conserto feito:** o `testar.ps1` passou a montar os três símbolos com `[char]`. Os outros quatro scripts já eram ASCII.

## Ligações

[[Licao - Lista generica estoura no PowerShell 5]] · [[Licao - stderr nativo mata o script no PowerShell 5]] · [[Licao - PowerShell acha o bash do WSL primeiro]]
