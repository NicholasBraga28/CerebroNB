# Permissão de escrita no D:

#pendencia · **resolvida em 2026-10-24**

**Como foi resolvida:** o dono rodou, num PowerShell **como administrador**, o `icacls` pelo SID da conta — o nome `pcdonich0\nicho` não serve de forma confiável numa conta Microsoft:

```
icacls "D:\CerebroNB" /grant "*S-1-5-21-1063632995-692959514-211056480-1001:(OI)(CI)F"
```

A primeira tentativa falhou porque a janela não estava elevada: a conta é administradora, mas o UAC só libera esse poder na janela aberta com *Executar como administrador*.

**O que veio depois:** o CerebroNB inteiro saiu de `C:\Users\nicho\Claude\cerebronb` para `D:\CerebroNB` — 603 arquivos, conferidos por hash e pelo git — e a cópia do `C:` foi apagada. Como as sessões já abriam em `D:\CerebroNB`, a mudança também ligou o `CLAUDE.md`, as skills e as travas, que até então nunca tinham carregado. Ver [[Licao - Gancho so vale na pasta onde a sessao abre]].

**O que continua valendo:** só `D:\CerebroNB` foi liberado. O resto do `D:` segue só leitura, porque o disco veio de outra instalação do Windows — pasta nova fora daqui precisa do mesmo comando, e quem roda é o dono.

**Como conferir:** `icacls "D:\CerebroNB"` mostra o SID da conta com `(OI)(CI)(F)`.

Ver [[Licao - D de dados read-only para o usuario]] e [[Peca - Desenho do CerebroNB]].
