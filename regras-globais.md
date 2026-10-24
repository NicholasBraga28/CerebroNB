# Instruções globais do Nicholas

Este arquivo mora no Cérebro, versionado no git dele, e é importado pelo `~/.claude/CLAUDE.md` — por isso vale em **toda** sessão, em qualquer pasta. Para mudar uma regra, edite aqui, não lá.

## Organização de arquivos (vale para TODAS as conversas)

Pasta base de todos os projetos feitos com o Claude: `D:\CerebroNB\projetos\` (desde 2026-10-24; antes era `C:\Users\nicho\Claude\`, que tinha pouco espaço).

### 1. Cada projeto tem sua pasta

- Todo arquivo que eu criar precisa morar em `D:\CerebroNB\projetos\<projeto>\`.
- Nome da pasta: minúsculas, sem acento, palavras separadas por hífen (ex.: `site-portfolio`, `planilha-financas`).
- As sessões abrem em `D:\CerebroNB` e trabalham no projeto **pelo caminho**. Não mude a sessão para a pasta do projeto: a memória, as skills e as travas do Cérebro dependem de a sessão abrir em `D:\CerebroNB`.
- Projeto novo, ou projeto que já existe e passa a ser cuidado pelo Cérebro: use `/projeto`. Ele cria a pasta (ou a junção), o git, o `pre-push`, a nota no cofre e a linha no índice.
- No início da conversa, se a sessão estiver num workspace temporário ("No folder" / `scratch-workspaces`) e a tarefa for gerar arquivos:
  1. Mude a sessão para `D:\CerebroNB` com `change_directory`.
  2. Olhe `D:\CerebroNB\projetos\INDICE.md` e as pastas existentes para ver se o assunto já pertence a um projeto.
  3. Se já existir, grave lá. Se não existir, crie o projeto com `/projeto`.
  4. Nunca deixe arquivos finais no workspace temporário — ele é apagado quando a sessão some.
- Perguntas rápidas que não geram arquivo: não crie pasta nenhuma.
- Projetos que já existem fora dessa pasta (ex.: `C:\Users\nicho\Claude\...`, `C:\Users\nicho\projeto-java`, `C:\Users\nicho\source\...`) continuam onde estão e entram em `projetos\` por **junção**; não mova nada sem eu pedir. Junção se desfaz com `cmd /c rmdir`, nunca apagando a pasta.

### 2. Assuntos paralelos ganham pasta própria

- Se durante a conversa surgir um arquivo que foge do assunto principal do projeto (um script auxiliar para outra coisa, um documento sobre outro tema, um teste avulso etc.), crie uma subpasta:
  `D:\CerebroNB\projetos\<projeto>\_paralelos\<assunto>\`
  e coloque ali **todos** os arquivos novos daquele assunto.
- Cada assunto paralelo tem sua própria subpasta (um assunto = uma pasta).
- Se o assunto não tiver relação nenhuma com o projeto, trate como projeto novo no nível de cima (`D:\CerebroNB\projetos\<novo-projeto>\`).
- Na dúvida se algo é "paralelo" ou "principal", pergunte em uma linha antes de criar.

### 3. Mantenha o índice atualizado

- `D:\CerebroNB\projetos\INDICE.md` lista cada projeto com uma linha de descrição e a data de criação.
- Ao criar um projeto ou uma pasta de assunto paralelo, adicione/atualize a linha correspondente.
- Cada pasta de projeto tem um `LEIAME.md` curto: o que é o projeto e o que há em cada subpasta de `_paralelos`.
- Cada projeto tem também uma nota no cofre do Cérebro (`D:\CerebroNB\cofre\Projeto - <Nome>.md`), ligada às técnicas que usa.

### 4. Ao terminar

- No fim da resposta, diga em uma linha onde os arquivos foram salvos.
