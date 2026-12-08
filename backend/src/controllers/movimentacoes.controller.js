
const prisma = require('../database');

// LISTAR HISTÓRICO DE MOVIMENTAÇÕES
async function listarMovimentacoes(req, res) {
  try {
    const movimentacoes = await prisma.movimentacao.findMany({
      include: {
        produto: true
      },
      orderBy: {
        data: 'desc'
      }
    });

    return res.status(200).json(movimentacoes);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      erro: 'Erro ao listar movimentações.'
    });
  }
}

// REGISTRAR ENTRADA OU SAÍDA
async function registrarMovimentacao(req, res) {
  const { produtoId, tipo, quantidade } = req.body;

  if (!Number.isInteger(produtoId) || produtoId <= 0) {
    return res.status(400).json({
      erro: 'Informe um ID de produto válido.'
    });
  }

  if (!['ENTRADA', 'SAIDA'].includes(tipo)) {
    return res.status(400).json({
      erro: 'O tipo deve ser ENTRADA ou SAIDA.'
    });
  }

  if (!Number.isInteger(quantidade) || quantidade <= 0) {
    return res.status(400).json({
      erro: 'A quantidade deve ser um número inteiro positivo.'
    });
  }

  try {
    const resultado = await prisma.$transaction(async (tx) => {
      const produto = await tx.produto.findUnique({
        where: { id: produtoId }
      });

      if (!produto) {
        const error = new Error('PRODUTO_NAO_ENCONTRADO');
        throw error;
      }

      if (tipo === 'SAIDA') {
        const atualizacao = await tx.produto.updateMany({
          where: {
            id: produtoId,
            quantidade: {
              gte: quantidade
            }
          },
          data: {
            quantidade: {
              decrement: quantidade
            }
          }
        });

        if (atualizacao.count === 0) {
          const error = new Error('ESTOQUE_INSUFICIENTE');
          throw error;
        }
      } else {
        await tx.produto.update({
          where: { id: produtoId },
          data: {
            quantidade: {
              increment: quantidade
            }
          }
        });
      }

      const movimentacao = await tx.movimentacao.create({
        data: {
          produtoId,
          tipo,
          quantidade
        }
      });

      const produtoAtualizado = await tx.produto.findUnique({
        where: { id: produtoId }
      });

      return {
        movimentacao,
        produto: produtoAtualizado
      };
    });

    return res.status(201).json({
      mensagem: 'Movimentação registrada com sucesso.',
      ...resultado
    });
  } catch (error) {
    if (error.message === 'PRODUTO_NAO_ENCONTRADO') {
      return res.status(404).json({
        erro: 'Produto não encontrado.'
      });
    }

    if (error.message === 'ESTOQUE_INSUFICIENTE') {
      return res.status(400).json({
        erro: 'Estoque insuficiente para realizar essa saída.'
      });
    }

    console.error(error);
    return res.status(500).json({
      erro: 'Erro ao registrar movimentação.'
    });
  }
}

module.exports = {
  listarMovimentacoes,
  registrarMovimentacao
};
