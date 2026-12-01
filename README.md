# Cantina ULBRA API

API back-end para controle de produtos, pedidos e vendas da cantina, desenvolvida conforme o Trabalho Prático de Desenvolvimento Back-End.

Marcelo Tuchtenhagen

Node.js, Express, Knex.js e SQLite3.

É necessário ter Node.js e npm instalados.

```bash
npm install
```

## Criar o banco
```bash
npx knex migrate:latest
```

## Popular o banco
```bash
npx knex seed:run
```

## Iniciar o servidor
```bash
npm start
```
Servidor padrão: `http://localhost:3000`.

## Endpoints

Todas as rotas abaixo usam o prefixo `/api`.

| Método | Rota | Descrição | Exemplo |
|---|---|---|---|
| GET | `/produtos` | Lista produtos; filtros `categoria` e `ativo` opcionais | `/api/produtos?categoria=Bebidas&ativo=true` |
| GET | `/produtos/:id` | Busca produto | `/api/produtos/1` |
| POST | `/produtos` | Cria produto | Corpo abaixo |
| PUT | `/produtos/:id` | Atualiza campos de produto | Corpo abaixo |
| DELETE | `/produtos/:id` | Exclui se não houver pedidos vinculados | `/api/produtos/1` |
| GET | `/pedidos` | Lista pedidos com paginação e filtro por aluno | `/api/pedidos?limit=10&offset=0&aluno_nome=Ana` |
| GET | `/pedidos/:id` | Busca pedido incluindo nome do produto | `/api/pedidos/1` |
| POST | `/pedidos` | Cria pedido e debita estoque | Corpo abaixo |
| DELETE | `/pedidos/:id` | Cancela pedido e devolve estoque | `/api/pedidos/1` |
| GET | `/relatorios/vendas-por-categoria` | Total vendido e quantidade de pedidos/itens por categoria | `/api/relatorios/vendas-por-categoria` |
| GET | `/relatorios/top-produtos` | Cinco produtos mais vendidos por valor | `/api/relatorios/top-produtos` |
| GET | `/relatorios/faturamento` | Soma das vendas em período | `/api/relatorios/faturamento?data_inicio=2026-11-01&data_fim=2026-11-30` |

### Criar produto
`POST /api/produtos`
```json
{
  "nome": "Sanduíche natural",
  "categoria": "Lanches",
  "preco": 10.5,
  "estoque": 15,
  "ativo": true
}
```
Resposta esperada: `201 Created`, com o produto criado e seu `id`.

### Atualizar produto
`PUT /api/produtos/1`
```json
{
  "preco": 13.5,
  "ativo": true
}
```

### Criar pedido
`POST /api/pedidos`
```json
{
  "aluno_nome": "João Silva",
  "produto_id": 1,
  "quantidade": 2
}
```
O campo `valor_total` enviado pelo cliente é ignorado. A API calcula o valor usando o preço armazenado no banco.

Resposta esperada: `201 Created`, incluindo o pedido e o valor calculado.

### Resposta de pedido
`GET /api/pedidos/1`
```json
{
  "id": 1,
  "aluno_nome": "Ana Souza",
  "produto_id": 1,
  "produto_nome": "X-Salada",
  "quantidade": 2,
  "valor_total": 25,
  "created_at": "2026-11-20 12:00:00",
  "updated_at": "2026-11-20 12:00:00"
}
```

### Erros e status HTTP
- `200`: consulta ou atualização concluída.
- `201`: recurso criado.
- `204`: exclusão/cancelamento concluído sem corpo de resposta.
- `400`: dados inválidos ou produto inativo.
- `404`: recurso não encontrado.
- `409`: conflito, como estoque insuficiente, nome duplicado ou produto com histórico.
- `500`: falha inesperada no servidor.

## Transações do Knex
A criação de pedido usa `db.transaction()` para consultar o produto, validar se está ativo e se há estoque suficiente, debitar o estoque e inserir o pedido como uma única operação. Se alguma etapa falhar, o Knex desfaz todas as alterações, evitando pedido sem débito ou débito sem pedido.

O cancelamento também usa transação: recupera a quantidade do pedido, devolve essa quantidade ao estoque e exclui o pedido. Assim, as duas operações são confirmadas juntas ou revertidas juntas.

## Observações
- Os seeds apagam os dados existentes nas tabelas antes de inserir os exemplos.
- O banco SQLite é criado localmente em `src/database/cantina.sqlite`.