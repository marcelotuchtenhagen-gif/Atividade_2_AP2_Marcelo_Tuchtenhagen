const db = require('../database/connection');

function erroServidor(res, erro) {
  console.error(erro);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}

exports.vendasPorCategoria = async (req, res) => {
  try {
    const dados = await db('pedidos')
      .join('produtos', 'pedidos.produto_id', 'produtos.id')
      .select('produtos.categoria')
      .sum({ total_vendido: 'pedidos.valor_total' })
      .count({ quantidade_itens: 'pedidos.id' })
      .groupBy('produtos.categoria')
      .orderBy('produtos.categoria', 'asc');
    return res.status(200).json(dados);
  } catch (erro) {
    return erroServidor(res, erro);
  }
};

exports.topProdutos = async (req, res) => {
  try {
    const dados = await db('pedidos')
      .join('produtos', 'pedidos.produto_id', 'produtos.id')
      .select('produtos.id', 'produtos.nome')
      .sum({ total_vendido: 'pedidos.valor_total' })
      .groupBy('produtos.id', 'produtos.nome')
      .orderBy('total_vendido', 'desc')
      .limit(5);
    return res.status(200).json(dados);
  } catch (erro) {
    return erroServidor(res, erro);
  }
};

exports.faturamento = async (req, res) => {
  try {
    const { data_inicio, data_fim } = req.query;
    if (!data_inicio || !data_fim ||
        Number.isNaN(Date.parse(data_inicio)) || Number.isNaN(Date.parse(data_fim)) ||
        new Date(data_inicio) > new Date(data_fim)) {
      return res.status(400).json({ erro: 'Informe data_inicio e data_fim válidas, com início anterior ou igual ao fim.' });
    }

    const resultado = await db('pedidos')
      .whereBetween('created_at', [`${data_inicio} 00:00:00`, `${data_fim} 23:59:59`])
      .sum({ faturamento: 'valor_total' })
      .first();

    return res.status(200).json({
      data_inicio,
      data_fim,
      faturamento: Number(resultado.faturamento || 0)
    });
  } catch (erro) {
    return erroServidor(res, erro);
  }
};