# JAVA CP 1.2 — entidade Aluno

#projeto

Checkpoint da FIAP: CRUD de `Aluno` em Java puro, com três padrões de projeto funcionando juntos.

- **Repositório:** [JAVA-CP-1.2](https://github.com/NicholasBraga28/JAVA-CP-1.2) · público · criado 2026-09-11
- **Banco:** SQLite em arquivo (`alunos.db`), tabela criada na primeira execução; driver `sqlite-jdbc` em `lib/`
- **Entidade:** `id`, `nome`, `email`, `curso`, `notaMedia`

## Os padrões

| Padrão | Onde | O que faz |
|---|---|---|
| Singleton | `conexao/ConexaoSingleton.java` | `getInstancia()` devolve sempre a mesma conexão, criada uma vez |
| Factory | `factory/DAOFactory.java` | `criarAlunoDAO()` monta o DAO já com a conexão do Singleton |
| DAO | `dao/AlunoDAO.java` + `AlunoDAOImpl.java` | salvar, buscar por id, listar, atualizar e deletar |

`main/Main.java` é o ponto de entrada que usa os três.

> Valor para o CerebroNB: é o repositório de brinquedo ideal para o primeiro despacho de leitura de um executor novo, como manda o [[Peca - Ciclo de trabalho]]. Pequeno, sem segredo, sem produção.

## Técnicas

**Pasta:** só no GitHub por enquanto — `/projeto` clona em `projetos/java-cp-1-2/` quando for trabalhar nele

[[Tecnica - Java]] · [[Tecnica - SQLite]] · [[Tecnica - Padroes DAO Factory Singleton]]
