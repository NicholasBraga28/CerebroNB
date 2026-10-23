# Placeholder de template vai pra produção

#licao · 2026-10-23

Aplicação retroativa de [[Regra - Toda falha vira licao]] sobre um achado do [[Projeto - Perfil do GitHub]].

**Erro:** o README do perfil está público desde 2025-03-28 com os três botões de contato nos valores de exemplo: `mailto:seuemail@exemplo.com`, `linkedin.com/in/seu-usuario`, e o badge de Instagram apontando para o LinkedIn de **outra pessoa** (`paulopontodev`).

**Causa:** o bloco de badges veio de um template e os valores nunca foram trocados. O badge do Instagram é a prova: ele carrega o link do autor do template, não um placeholder — ou seja, o conteúdo foi copiado inteiro, e nem os campos óbvios (`seuemail`, `seu-usuario`) foram revisados.

O agravante é o tipo de arquivo: README de perfil é página de vitrine, não código. Ninguém roda teste nele, nenhum lint reclama, e o erro é invisível para quem escreveu — só aparece para quem clica. Ficou 19 meses no ar.

**Regra:** conteúdo vindo de template passa por uma varredura de placeholder **antes do primeiro commit**, e link em material público é clicado uma vez. Vale especialmente para o que não tem teste: README, badge, perfil, página de apresentação.

**Como conferir:**

```
grep -rniE "seu-?(email|usuario|nome)|exemplo\.com|your-?(name|email)|TODO|lorem" --include=*.md .
```

Para os links, abrir cada um uma vez. É o único teste que existe para esse tipo de arquivo.

**Estado:** os links certos ainda dependem do dono — ver [[Pendencia - Perfil do GitHub com links de exemplo]].

> Por que isso importa mais que parece: é o primeiro repositório que um recrutador abre, e hoje nenhum dos três botões leva a você — um leva a um terceiro.
