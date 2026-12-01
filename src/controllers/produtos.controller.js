const db = require('../database/connection');

function erroServidor(res, erro) {
  console.error(erro);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}

exports.listar = async (req, res) => {
  try {
    let consulta = db('produtos').select(
      'id', 'nome', 'categoria', 'preco', 'estoque', 'ativo'
    );

    if (req.query.categoria) consulta = consulta.where('categoria', req.query.categoria);
    if (req.query.ativo !== undefined) {
      if (!['true', 'false', '1', '0'].includes(String(req.query.ativo).toLowerCase())) {
        return res.status(400).json({ erro: 'O filtro ativo deve ser true ou false.' });
      }
      const ativo = ['true', '1'].includes(String(req.query.ativo).toLowerCase());
      consulta = consulta.where('ativo', ativo);
    }

    const produtos = await consulta.orderBy('id', 'asc');
    return res.status(200).json(produtos);
  } catch (erro) {
    return erroServidor(res, erro);
  }
};

exports.buscarPorId = async (req, res) => {
  try {
    const produto = await db('produtos').select(
      'id', 'nome', 'categoria', 'preco', 'estoque', 'ativo'
    ).where({ id: req.params.id }).first();

    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado.' });
    return res.status(200).json(produto);
  } catch (erro) {
    return erroServidor(res, erro);
  }
};

exports.criar = async (req, res) => {
  try {
    const { nome, categoria, preco, estoque, ativo = true } = req.body;

    if (typeof nome !== 'string' || !nome.trim() || nome.length > 80 ||
        typeof categoria !== 'string' || !categoria.trim() || categoria.length > 30 ||
        preco === undefined || !Number.isFinite(Number(preco)) || Number(preco) <= 0 ||
        estoque === undefined || !Number.isInteger(Number(estoque)) || Number(estoque) < 0 ||
        typeof ativo !== 'boolean') {
      return res.status(400).json({ erro: 'Informe nome, categoria, preço positivo, estoque inteiro não negativo e ativo booleano.' });
    }

    const duplicado = await db('produtos').where({ nome: nome.trim() }).first('id');
    if (duplicado) return res.status(409).json({ erro: 'Já existe produto com esse nome.' });

    const [id] = await db('produtos').insert({
      nome: nome.trim(), categoria: categoria.trim(),
      preco: Number(Number(preco).toFixed(2)), estoque: Number(estoque), ativo
    });

    const produto = await db('produtos').where({ id }).first();
    return res.status(201).json(produto);
  } catch (erro) {
    return erroServidor(res, erro);
  }
};

exports.atualizar = async (req, res) => {
  try {
    const id = req.params.id;
    const existente = await db('produtos').where({ id }).first();
    if (!existente) return res.status(404).json({ erro: 'Produto não encontrado.' });

    const { nome, categoria, preco, estoque, ativo } = req.body;
    const dados = {};

    if (nome !== undefined) {
      if (typeof nome !== 'string' || !nome.trim() || nome.length > 80)
        return res.status(400).json({ erro: 'Nome inválido.' });
      dados.nome = nome.trim();
    }
    if (categoria !== undefined) {
      if (typeof categoria !== 'string' || !categoria.trim() || categoria.length > 30)
        return res.status(400).json({ erro: 'Categoria inválida.' });
      dados.categoria = categoria.trim();
    }
    if (preco !== undefined) {
      if (!Number.isFinite(Number(preco)) || Number(preco) <= 0)
        return res.status(400).json({ erro: 'Preço deve ser um número positivo.' });
      dados.preco = Number(Number(preco).toFixed(2));
    }
    if (estoque !== undefined) {
      if (!Number.isInteger(Number(estoque)) || Number(estoque) < 0)
        return res.status(400).json({ erro: 'Estoque deve ser inteiro não negativo.' });
      dados.estoque = Number(estoque);
    }
    if (ativo !== undefined) {
      if (typeof ativo !== 'boolean') return res.status(400).json({ erro: 'Ativo deve ser booleano.' });
      dados.ativo = ativo;
    }
    if (dados.nome) {
      const duplicado = await db('produtos').where({ nome: dados.nome }).whereNot({ id }).first('id');
      if (duplicado) return res.status(409).json({ erro: 'Já existe produto com esse nome.' });
    }
    if (Object.keys(dados).length === 0)
      return res.status(400).json({ erro: 'Informe ao menos um campo válido para atualizar.' });

    await db('produtos').where({ id }).update(dados);
    const atualizado = await db('produtos').where({ id }).first();
    return res.status(200).json(atualizado);
  } catch (erro) {
    return erroServidor(res, erro);
  }
};

exports.remover = async (req, res) => {
  try {
    const id = req.params.id;
    const produto = await db('produtos').where({ id }).first();
    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado.' });

    const vinculado = await db('pedidos').where({ produto_id: id }).first('id');
    if (vinculado) return res.status(409).json({ erro: 'Não é possível excluir produto com pedidos vinculados.' });

    await db('produtos').where({ id }).del();
    return res.status(204).send();
  } catch (erro) {
    return erroServidor(res, erro);
  }
};