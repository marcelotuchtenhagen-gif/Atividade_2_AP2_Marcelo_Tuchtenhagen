const db = require('../database/connection');

function erroServidor(res, erro) {
  console.error(erro);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}

exports.listar = async (req, res) => {
  try {
    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);
    const offset = req.query.offset === undefined ? 0 : Number(req.query.offset);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100 ||
        !Number.isInteger(offset) || offset < 0) {
      return res.status(400).json({ erro: 'limit deve ser de 1 a 100 e offset deve ser inteiro não negativo.' });
    }

    let consulta = db('pedidos').select(
      'id', 'aluno_nome', 'produto_id', 'quantidade', 'valor_total', 'created_at', 'updated_at'
    );
    if (req.query.aluno_nome) consulta = consulta.whereLike('aluno_nome', `%${req.query.aluno_nome}%`);

    const pedidos = await consulta.orderBy('created_at', 'desc').limit(limit).offset(offset);
    return res.status(200).json({ limit, offset, pedidos });
  } catch (erro) {
    return erroServidor(res, erro);
  }
};

exports.buscarPorId = async (req, res) => {
  try {
    const pedido = await db('pedidos')
      .join('produtos', 'pedidos.produto_id', 'produtos.id')
      .select(
        'pedidos.id', 'pedidos.aluno_nome', 'pedidos.produto_id',
        'produtos.nome as produto_nome', 'pedidos.quantidade',
        'pedidos.valor_total', 'pedidos.created_at', 'pedidos.updated_at'
      )
      .where('pedidos.id', req.params.id).first();

    if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado.' });
    return res.status(200).json(pedido);
  } catch (erro) {
    return erroServidor(res, erro);
  }
};

exports.criar = async (req, res) => {
  const { aluno_nome, produto_id, quantidade } = req.body;
  if (typeof aluno_nome !== 'string' || !aluno_nome.trim() || aluno_nome.length > 100 ||
      !Number.isInteger(Number(produto_id)) || Number(produto_id) < 1 ||
      !Number.isInteger(Number(quantidade)) || Number(quantidade) < 1) {
    return res.status(400).json({ erro: 'Informe aluno_nome, produto_id válido e quantidade inteira mínima 1.' });
  }

  try {
    const pedido = await db.transaction(async (trx) => {
      const produto = await trx('produtos').where({ id: Number(produto_id) }).first();
      if (!produto) {
        const erro = new Error('Produto não encontrado.');
        erro.status = 404;
        throw erro;
      }
      if (!produto.ativo) {
        const erro = new Error('Produto inativo');
        erro.status = 400;
        throw erro;
      }
      if (produto.estoque < Number(quantidade)) {
        const erro = new Error('Estoque insuficiente');
        erro.status = 409;
        throw erro;
      }

      const valorTotal = Number((Number(produto.preco) * Number(quantidade)).toFixed(2));
      await trx('produtos').where({ id: produto.id })
        .update({ estoque: produto.estoque - Number(quantidade) });

      const agora = new Date().toISOString();
      const [id] = await trx('pedidos').insert({
        aluno_nome: aluno_nome.trim(),
        produto_id: produto.id,
        quantidade: Number(quantidade),
        valor_total: valorTotal,
        created_at: agora,
        updated_at: agora
      });

      return await trx('pedidos').where({ id }).first();
    });

    return res.status(201).json(pedido);
  } catch (erro) {
    if (erro.status) return res.status(erro.status).json({ erro: erro.message });
    return erroServidor(res, erro);
  }
};

exports.remover = async (req, res) => {
  try {
    await db.transaction(async (trx) => {
      const pedido = await trx('pedidos').where({ id: req.params.id }).first();
      if (!pedido) {
        const erro = new Error('Pedido não encontrado.');
        erro.status = 404;
        throw erro;
      }
      await trx('produtos').where({ id: pedido.produto_id })
        .increment('estoque', pedido.quantidade);
      await trx('pedidos').where({ id: pedido.id }).del();
    });
    return res.status(204).send();
  } catch (erro) {
    if (erro.status) return res.status(erro.status).json({ erro: erro.message });
    return erroServidor(res, erro);
  }
};