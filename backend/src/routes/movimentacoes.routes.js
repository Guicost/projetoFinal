
const express = require('express');

const movimentacoesController = require('../controllers/movimentacoes.controller');

const router = express.Router();

// Listar histórico
router.get('/', movimentacoesController.listarMovimentacoes);

// Registrar entrada ou saída
router.post('/', movimentacoesController.registrarMovimentacao);

module.exports = router;
