exports.seed = async function (knex) {
  await knex('pedidos').del();

  const produtos = await knex('produtos').select('id', 'nome', 'preco');
  const porNome = Object.fromEntries(produtos.map((p) => [p.nome, p]));

  const exemplos = [
    { aluno_nome: 'Ana Souza', nome: 'X-Salada', quantidade: 2, data: '2026-11-20 12:00:00' },
    { aluno_nome: 'Bruno Lima', nome: 'Café', quantidade: 1, data: '2026-11-21 09:30:00' },
    { aluno_nome: 'Carla Alves', nome: 'Suco de laranja', quantidade: 2, data: '2026-11-22 10:15:00' },
    { aluno_nome: 'Diego Rocha', nome: 'Pastel de queijo', quantidade: 3, data: '2026-11-23 11:45:00' },
    { aluno_nome: 'Eva Martins', nome: 'X-Bacon', quantidade: 1, data: '2026-11-24 12:20:00' }
  ];

  for (const exemplo of exemplos) {
    const produto = porNome[exemplo.nome];
    await knex('pedidos').insert({
      aluno_nome: exemplo.aluno_nome,
      produto_id: produto.id,
      quantidade: exemplo.quantidade,
      valor_total: Number((produto.preco * exemplo.quantidade).toFixed(2)),
      created_at: exemplo.data,
      updated_at: exemplo.data
    });
    await knex('produtos').where({ id: produto.id })
      .decrement('estoque', exemplo.quantidade);
  }
};