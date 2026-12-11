# Gerenciador de Dispensa

Controle do estoque de casa com lista de compras mensal gerada automaticamente.

Cada item tem um **consumo por dia** e uma **margem de segurança**. O estoque é a soma das entradas menos a soma das saídas. A lista de compras do mês é calculada assim:

```
mensal      = meta mensal (se preenchida)  OU  consumo/dia × dias do mês
necessidade = mensal × (1 + margem%) − estoque atual   (só entram itens com necessidade > 0)
```

## Requisitos

- Node.js 18.19 ou mais novo
- MySQL 8

## Como rodar

```bash
npm install          # dependências da raiz (concurrently)
npm run setup        # dependências do backend e do frontend

cp backend/.env.example backend/.env   # ajuste usuário e senha do MySQL
npm run seed         # cria o banco, as tabelas e as unidades/categorias padrão

npm run dev          # sobe a API (porta 3333) e o site (http://localhost:5173)
```

O `npm run seed` pode rodar mais de uma vez: ele não apaga nem duplica nada. A estrutura do banco fica em [`backend/db/schema.sql`](backend/db/schema.sql).

O frontend procura a API em `http://localhost:3333`. Para usar outro endereço, defina `VITE_API_URL` em `frontend/.env`.

## Estrutura

```
backend/
  db/schema.sql        estrutura do banco
  src/server.ts        Express: rotas e tratamento de erros
  src/routes/          items, stocks, shopping, categories, units
  src/services/        cálculo de estoque e da lista de compras
  src/seed.ts          cria o banco e os dados iniciais
frontend/
  src/pages/           Dashboard, Itens, Estoque, Lista de Compras
  src/components/      formulários de item e de movimentação
  src/api.ts           cliente da API
```

## API

| Método | Rota | O que faz |
|---|---|---|
| GET | `/items` | lista os itens |
| POST | `/items` | cadastra item |
| PUT | `/items/:id` | edita item |
| DELETE | `/items/:id` | exclui item e o histórico dele |
| GET | `/stocks/current` | estoque atual de cada item |
| POST | `/stocks/move` | lança entrada (`in`) ou saída (`out`); recusa saída maior que o saldo |
| POST | `/shopping/generate` | gera ou recalcula a lista do mês (`{ year, month }`) |
| GET | `/shopping/:year/:month` | lista do mês (`list_id: null` se ainda não foi gerada) |
| GET/POST/PUT/DELETE | `/categories`, `/units` | cadastro de categorias e unidades |

Erros voltam como `{ "message": "..." }`, com status 400 (dados inválidos), 404, 409 (conflito, como estoque insuficiente ou nome repetido) ou 500.
