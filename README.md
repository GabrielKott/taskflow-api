# TaskFlow API

[![CI](https://github.com/GabrielKott/taskflow-api/actions/workflows/ci.yml/badge.svg)](https://github.com/GabrielKott/taskflow-api/actions/workflows/ci.yml)

API REST de gerenciamento de tarefas construída com **TypeScript** e apenas os módulos nativos do Node.js — zero dependências de runtime.

## Funcionalidades

- CRUD completo de tarefas (criar, listar, ler, atualizar, apagar)
- Status (`pendente`, `em_andamento`, `concluida`) e prioridade (`baixa`, `media`, `alta`)
- Filtro por status via query string
- Validação de entrada com mensagens de erro claras
- Testes automatizados com o test runner nativo do Node (`node:test`)
- CI no GitHub Actions a cada push

## Como rodar

```bash
npm install
npm run build
npm start        # http://localhost:3000
```

## Testes

```bash
npm test
```

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| GET | `/saude` | Health check |
| GET | `/tarefas` | Lista tarefas (aceita `?status=pendente`) |
| POST | `/tarefas` | Cria tarefa (`titulo` obrigatório) |
| GET | `/tarefas/:id` | Busca uma tarefa |
| PATCH | `/tarefas/:id` | Atualiza campos da tarefa |
| DELETE | `/tarefas/:id` | Remove a tarefa |

### Exemplo

```bash
curl -X POST http://localhost:3000/tarefas \
  -H "Content-Type: application/json" \
  -d '{"titulo": "Estudar TypeScript", "prioridade": "alta"}'
```

## Estrutura

```
src/
  server.ts   # rotas HTTP e validação
  store.ts    # armazenamento em memória
  types.ts    # tipos compartilhados
test/
  api.test.ts # testes de integração da API
```

## Autor

**Gabriel Kott** — estudante de Sistemas de Informação na FIAP.
[Portfólio](https://gabrielkott.github.io) · [LinkedIn](https://www.linkedin.com/in/gabriel-kott-3494342ab)
