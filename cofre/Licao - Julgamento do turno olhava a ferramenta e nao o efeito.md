# Julgamento do turno olhava a ferramenta e não o efeito

#licao · 2026-10-26

Achada pelo revisor de contexto limpo, nos dados reais do painel.

**Erro:** o turno que commitou o painel ao vivo (`32ac465`) foi julgado "só conversa", com 0 commits. O cartão "precisa de polimento" do turno anterior continuou em Pendentes, cobrando dois arquivos que já estavam no commit.

**Causa:** o `vivo.ts` só conta commits nos repositórios dos arquivos que `Edit`, `Write` e `NotebookEdit` tocaram. Um turno que só roda `git commit` pelo Bash não toca arquivo nenhum, então nenhum repositório é olhado. Pelo mesmo motivo, mudança feita só pelo Bash (sed, PowerShell) também vira "conversa".

**Regra:** o sinal de que o turno fez algo vem do efeito — o git da pasta da sessão, mais o dos arquivos tocados —, não da ferramenta que o produziu.

**Como conferir:** num turno, commite pelo Bash um arquivo já editado. O painel tem de mostrar "1 commit(s)", e o cartão de polimento anterior tem de sair de Pendentes.

## Ligações

[[Peca - Painel]] · [[Pendencia - Achados da revisao do painel ao vivo]]
