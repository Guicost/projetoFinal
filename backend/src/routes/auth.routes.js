
const express = require('express');

const router = express.Router();

const {
  cadastrar,
  login,
  perfil
} = require('../controllers/auth.controller');

const autenticar = require('../middlewares/auth.middleware');

router.post('/cadastro', cadastrar);
router.post('/login', login);
router.get('/me', autenticar, perfil);

module.exports = router;
