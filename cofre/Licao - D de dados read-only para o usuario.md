# D: é read-only para o usuário

#licao · 2026-10-23

**Erro:** tentei criar `D:\CerebroNB\cofre` e levei *Permission denied* no bash, no PowerShell e no Write — inclusive com o sandbox desligado.

**Causa:** `D:\CerebroNB` é de `BUILTIN\Administradores` e `BUILTIN\Usuários` tem só `ReadAndExecute`, herdado da raiz do `D:`, que está com a mesma ACL. A pasta foi criada com elevação. O usuário `pcdonich0\nicho` não é dono, então nem muda a ACL sozinho.

Indício de origem: `found.000` a `found.005` e `Config.Msi` na raiz do `D:` — rastro de `chkdsk`. O disco passou por recuperação e provavelmente perdeu as ACLs no caminho.

**Regra:** antes de planejar onde um projeto mora, **testar escrita de verdade** no caminho — criar e apagar um arquivo. `ls` funcionando não significa nada; a raiz do `D:` lista bem e não deixa escrever.

**Como conferir:**

```
icacls "D:\CerebroNB"
```

Se `Usuários` aparecer só com `(RX)`, está travado. O conserto é do dono, em PowerShell elevado:

```
icacls "D:\CerebroNB" /grant "pcdonich0\nicho:(OI)(CI)F"
```

**Nota de limite:** mudar ACL é configuração de segurança — o coordenador não faz, entrega o comando. Ver [[Regra - Push so com OK citando o hash]], mesma categoria de ação.

Ver [[Pendencia - Permissao de escrita no D]].
