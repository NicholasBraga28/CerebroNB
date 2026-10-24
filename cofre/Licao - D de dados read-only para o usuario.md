# D: é read-only para o usuário

#licao · 2026-10-23

**Erro:** tentei criar `D:\CerebroNB\cofre` e levei *Permission denied* no bash, no PowerShell e no Write — inclusive com o sandbox desligado.

**Causa:** `D:\CerebroNB` é de `BUILTIN\Administradores` e `BUILTIN\Usuários` tem só `ReadAndExecute`, herdado da raiz do `D:`, que está com a mesma ACL. A pasta foi criada com elevação. O usuário `pcdonich0\nicho` não é dono, então nem muda a ACL sozinho.

~~Indício de origem: rastro de `chkdsk` (`found.000` a `found.005`), o disco teria perdido as ACLs.~~ **Corrigido em 2026-10-24:** o `D:` veio de **outra instalação do Windows**. As pastas antigas da raiz (`Fortnite`, o driver do teclado) pertencem a `S-1-5-21-1408060710-20850413-2891523352-1001`, um SID de outra máquina; o usuário atual é `S-1-5-21-1063632995-692959514-211056480-1001`. A raiz do `D:` dá aos Usuários só leitura, e nenhuma conta desta instalação é dona de nada lá — por isso toda pasta nova no `D:` nasce travada. Os `found.00x` são do `chkdsk`, mas não explicam a ACL.

A conta `nicho` é **conta Microsoft e é administradora**, mas o processo comum não é elevado (o UAC filtra o grupo Administradores). Por isso o comando só funciona numa janela aberta com *Executar como administrador*.

**Regra:** antes de planejar onde um projeto mora, **testar escrita de verdade** no caminho — criar e apagar um arquivo. `ls` funcionando não significa nada; a raiz do `D:` lista bem e não deixa escrever.

**Como conferir:**

```
icacls "D:\CerebroNB"
```

Se `Usuários` aparecer só com `(RX)`, está travado. O conserto é do dono, em PowerShell elevado:

```
icacls "D:\CerebroNB" /grant "*S-1-5-21-1063632995-692959514-211056480-1001:(OI)(CI)F"
```

Pelo SID, não pelo nome: com conta Microsoft, o nome pode não resolver ("Nenhum mapeamento entre nomes de conta e IDs de segurança"). O SID sai de `whoami /user`.

**Nota de limite:** mudar ACL é configuração de segurança — o coordenador não faz, entrega o comando. Ver [[Regra - Push so com OK citando o hash]], mesma categoria de ação.

**Desfecho, 2026-10-24:** o comando pelo SID, numa janela elevada, liberou `D:\CerebroNB`, e o projeto foi para lá. O resto do `D:` continua travado.

Ver [[Pendencia - Permissao de escrita no D]].
