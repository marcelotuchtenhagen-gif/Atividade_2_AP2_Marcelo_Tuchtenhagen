exports.up = function (knex) {
  return knex.schema.createTable('pedidos', (table) => {
    table.increments('id').primary();
    table.string('aluno_nome', 100).notNullable();
    table.integer('produto_id').unsigned().notNullable()
      .references('id').inTable('produtos').onDelete('RESTRICT');
    table.integer('quantidade').notNullable();
    table.decimal('valor_total', 8, 2).notNullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
    table.check('quantidade >= 1');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('pedidos');
};