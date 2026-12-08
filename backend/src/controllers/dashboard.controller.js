
const prisma = require('../database');

// RESUMO GERAL DO ESTOQUE
async function obterDashboard(req, res) {
  try {
    // Buscar todos os produtos
    const produtos = await prisma.produto.findMany();

    // Total de produtos cadastrados
    const totalProdutos = produtos.length;

    // Somar todas as unidades disponíveis
    const totalUnidades = produtos.reduce(
      (total, produto) => total + produto.quantidade,
      0
    );

    // Produtos com estoque baixo
    const produtosEstoqueBaixo = produtos.filter(
      produto => produto.quantidade <= produto.estoqueMinimo
    );

    // Produtos com estoque normal
    const produtosEstoqueNormal = produtos.filter(
      produto => produto.quantidade > produto.estoqueMinimo
    );

    return res.status(200).json({
      totalProdutos,
      totalUnidades,
      produtosEstoqueBaixo: produtosEstoqueBaixo.length,
      produtosEstoqueNormal: produtosEstoqueNormal.length
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      erro: 'Erro ao gerar o dashboard.'
    });
  }
}

module.exports = {
  obterDashboard
};
