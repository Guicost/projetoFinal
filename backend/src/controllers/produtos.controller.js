
const prisma = require('../database');
const fs = require('fs');
const path = require('path');

const pastaUploads = path.join(__dirname, '../../uploads');

function excluirArquivo(imagem) {
  if (!imagem) return;

  const nomeArquivo = path.basename(imagem);
  const caminho = path.join(pastaUploads, nomeArquivo);

  if (fs.existsSync(caminho)) {
    fs.unlinkSync(caminho);
  }
}

function validarEstoqueMinimo(valor) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= 0;
}

// LISTAR PRODUTOS
async function listarProdutos(req, res) {
  try {
    const produtos = await prisma.produto.findMany({
      orderBy: { id: 'asc' }
    });

    return res.status(200).json(produtos);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      erro: 'Erro ao listar produtos.'
    });
  }
}

// BUSCAR PRODUTO
async function buscarProduto(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ erro: 'ID inválido.' });
  }

  try {
    const produto = await prisma.produto.findUnique({
      where: { id }
    });

    if (!produto) {
      return res.status(404).json({
        erro: 'Produto não encontrado.'
      });
    }

    return res.status(200).json(produto);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      erro: 'Erro ao buscar produto.'
    });
  }
}

// CADASTRAR PRODUTO
async function cadastrarProduto(req, res) {
  const { nome, descricao, estoqueMinimo } = req.body;

  if (!nome || typeof nome !== 'string' || !nome.trim()) {
    if (req.file) excluirArquivo(req.file.filename);

    return res.status(400).json({
      erro: 'O nome do produto é obrigatório.'
    });
  }

  const minimo = estoqueMinimo === undefined
    ? 0
    : Number(estoqueMinimo);

  if (!validarEstoqueMinimo(minimo)) {
    if (req.file) excluirArquivo(req.file.filename);

    return res.status(400).json({
      erro: 'Estoque mínimo inválido.'
    });
  }

  if (
    descricao !== undefined &&
    descricao !== '' &&
    typeof descricao !== 'string'
  ) {
    if (req.file) excluirArquivo(req.file.filename);

    return res.status(400).json({
      erro: 'A descrição deve ser um texto.'
    });
  }

  try {
    const imagem = req.file
      ? `/uploads/${req.file.filename}`
      : null;

    const produto = await prisma.produto.create({
      data: {
        nome: nome.trim(),
        descricao: descricao?.trim() || null,
        estoqueMinimo: minimo,
        imagem
      }
    });

    return res.status(201).json(produto);
  } catch (error) {
    if (req.file) excluirArquivo(req.file.filename);

    console.error(error);
    return res.status(500).json({
      erro: 'Erro ao cadastrar produto.'
    });
  }
}

// EDITAR PRODUTO
async function editarProduto(req, res) {
  const id = Number(req.params.id);
  const { nome, descricao, estoqueMinimo } = req.body;

  if (!Number.isInteger(id) || id <= 0) {
    if (req.file) excluirArquivo(req.file.filename);

    return res.status(400).json({ erro: 'ID inválido.' });
  }

  if (
    nome !== undefined &&
    (typeof nome !== 'string' || !nome.trim())
  ) {
    if (req.file) excluirArquivo(req.file.filename);

    return res.status(400).json({
      erro: 'O nome deve ser um texto válido.'
    });
  }

  if (
    descricao !== undefined &&
    descricao !== '' &&
    descricao !== null &&
    typeof descricao !== 'string'
  ) {
    if (req.file) excluirArquivo(req.file.filename);

    return res.status(400).json({
      erro: 'A descrição deve ser um texto.'
    });
  }

  if (
    estoqueMinimo !== undefined &&
    !validarEstoqueMinimo(estoqueMinimo)
  ) {
    if (req.file) excluirArquivo(req.file.filename);

    return res.status(400).json({
      erro: 'Estoque mínimo inválido.'
    });
  }

  try {
    const produtoAtual = await prisma.produto.findUnique({
      where: { id }
    });

    if (!produtoAtual) {
      if (req.file) excluirArquivo(req.file.filename);

      return res.status(404).json({
        erro: 'Produto não encontrado.'
      });
    }

    const imagem = req.file
      ? `/uploads/${req.file.filename}`
      : produtoAtual.imagem;

    const produto = await prisma.produto.update({
      where: { id },
      data: {
        ...(nome !== undefined && { nome: nome.trim() }),
        ...(descricao !== undefined && {
          descricao: descricao?.trim() || null
        }),
        ...(estoqueMinimo !== undefined && {
          estoqueMinimo: Number(estoqueMinimo)
        }),
        ...(req.file && { imagem })
      }
    });

    if (req.file && produtoAtual.imagem) {
      excluirArquivo(produtoAtual.imagem);
    }

    return res.status(200).json({
      mensagem: 'Produto atualizado com sucesso.',
      produto
    });
  } catch (error) {
    if (req.file) excluirArquivo(req.file.filename);

    console.error(error);
    return res.status(500).json({
      erro: 'Erro ao atualizar produto.'
    });
  }
}

// EXCLUIR PRODUTO
async function excluirProduto(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ erro: 'ID inválido.' });
  }

  try {
    const produto = await prisma.produto.findUnique({
      where: { id },
      include: { movimentacoes: true }
    });

    if (!produto) {
      return res.status(404).json({
        erro: 'Produto não encontrado.'
      });
    }

    if (produto.movimentacoes.length > 0) {
      return res.status(409).json({
        erro: 'Não é possível excluir um produto que possui movimentações registradas.'
      });
    }

    await prisma.produto.delete({
      where: { id }
    });

    if (produto.imagem) {
      excluirArquivo(produto.imagem);
    }

    return res.status(200).json({
      mensagem: 'Produto excluído com sucesso.'
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      erro: 'Erro ao excluir produto.'
    });
  }
}

// ESTOQUE BAIXO
async function listarEstoqueBaixo(req, res) {
  try {
    const produtos = await prisma.produto.findMany({
      orderBy: { quantidade: 'asc' }
    });

    const produtosBaixos = produtos.filter(
      produto => produto.quantidade <= produto.estoqueMinimo
    );

    return res.status(200).json({
      total: produtosBaixos.length,
      produtos: produtosBaixos
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      erro: 'Erro ao consultar estoque baixo.'
    });
  }
}

module.exports = {
  listarProdutos,
  buscarProduto,
  cadastrarProduto,
  editarProduto,
  excluirProduto,
  listarEstoqueBaixo
};
