# Padroes DAO Factory Singleton

#tecnica

Três padrões de projeto clássicos usados juntos no acesso a dados.

## Onde usei

| Projeto | Versão | Para quê |
|---|---|---|
| [[Projeto - JAVA CP 1.2]] | — | conexão, criação e acesso do CRUD |

## O que aprendi

- **Singleton** — uma conexão só (`ConexaoSingleton.getInstancia()`).
- **Factory** — monta o DAO já com a conexão (`DAOFactory.criarAlunoDAO()`).
- **DAO** — interface + implementação para salvar, buscar, listar, atualizar e deletar.

## Ligações

[[Tecnica - Java]]
