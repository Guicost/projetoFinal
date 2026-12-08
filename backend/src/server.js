
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

const autenticar = require('./middlewares/auth.middleware');

const authRoutes = require('./routes/auth.routes');
const produtosRoutes = require('./routes/produtos.routes');
const movimentacoesRoutes = require('./routes/movimentacoes.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

app.use(cors());
app.use(express.json());

// Disponibiliza as imagens dos produtos
app.use(
  '/uploads',
  express.static(path.join(__dirname, '../uploads'))
);

// Rota inicial
app.get('/', (req, res) => {
  res.json({
    mensagem: 'API EstoqueFácil funcionando!'
  });
});

// Rotas públicas
app.use('/auth', authRoutes);

// Rotas protegidas
app.use('/produtos', autenticar, produtosRoutes);
app.use('/movimentacoes', autenticar, movimentacoesRoutes);
app.use('/dashboard', autenticar, dashboardRoutes);

const PORT = 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
