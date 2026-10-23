# Permissão de escrita no D:

#pendencia

**Espera:** você, num PowerShell **como administrador**.

```
icacls "D:\CerebroNB" /grant "pcdonich0\nicho:(OI)(CI)F"
```

**Por que não faço:** mudar ACL é configuração de segurança, e a pasta é de `BUILTIN\Administradores` — nem com o sandbox desligado eu escrevo lá.

**Bloqueia:** o cofre e os 7 arquivos do [[Peca - Desenho do CerebroNB]] moram em `D:\CerebroNB`. Enquanto estiver travado, o cofre fica no scratchpad da sessão, que é apagado quando a sessão sai.

**Alternativa, se você preferir não mexer na ACL:** `C:\Users\nicho\Claude\cerebronb\` grava normal e é a regra do seu `CLAUDE.md` global — mas o `C:` tem 18,3 GB livres contra 486 GB no `D:`, e o desenho previa worktrees no `D:`.

**Como conferir que resolveu:** `icacls "D:\CerebroNB"` passa a mostrar `nicho:(OI)(CI)(F)`.

Ver [[Licao - D de dados read-only para o usuario]].
