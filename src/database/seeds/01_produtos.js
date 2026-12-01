exports.seed = async function (knex) {
  await knex('pedidos').del();
  await knex('produtos').del();

  await knex('produtos').insert([
    { nome: 'X-Salada', categoria: 'Lanches', preco: 12.50, estoque: 30, ativo: true },
    { nome: 'X-Bacon', categoria: 'Lanches', preco: 16.00, estoque: 20, ativo: true },
    { nome: 'Pastel de queijo', categoria: 'Lanches', preco: 8.00, estoque: 25, ativo: true },
    { nome: 'Café', categoria: 'Bebidas', preco: 4.00, estoque: 50, ativo: true },
    { nome: 'Suco de laranja', categoria: 'Bebidas', preco: 7.50, estoque: 35, ativo: true },
    { nome: 'Água mineral', categoria: 'Bebidas', preco: 3.00, estoque: 60, ativo: true },
    { nome: 'Brownie', categoria: 'Sobremesas', preco: 6.50, estoque: 18, ativo: true }
  ]);
};