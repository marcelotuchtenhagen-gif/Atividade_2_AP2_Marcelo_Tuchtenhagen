const express = require('express');
const produtosRoutes = require('./routes/produtos.routes');
const pedidosRoutes = require('./routes/pedidos.routes');
const relatoriosRoutes = require('./routes/relatorios.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({ mensagem: 'Cantina ULBRA API está funcionando.' });
});

app.use('/api/produtos', produtosRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/relatorios', relatoriosRoutes);

app.use((req, res) => {
  res.status(404).json({ erro: 'Endereço não encontrado.' });
});

app.listen(PORT, () => {
  console.log(`Servidor executando em http://localhost:${PORT}`);
});