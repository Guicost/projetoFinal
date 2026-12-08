
const express = require('express');

const produtosController = require('../controllers/produtos.controller');
const upload = require('../middlewares/upload');

const router = express.Router();

router.get('/estoque-baixo', produtosController.listarEstoqueBaixo);

router.get('/', produtosController.listarProdutos);

router.get('/:id', produtosController.buscarProduto);

router.post(
  '/',
  upload.single('imagem'),
  produtosController.cadastrarProduto
);

router.put(
  '/:id',
  upload.single('imagem'),
  produtosController.editarProduto
);

router.delete('/:id', produtosController.excluirProduto);

module.exports = router;
