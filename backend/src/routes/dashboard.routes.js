
const express = require('express');

const dashboardController = require('../controllers/dashboard.controller');

const router = express.Router();

// Consultar resumo geral do estoque
router.get('/', dashboardController.obterDashboard);

module.exports = router;
