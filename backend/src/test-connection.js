
const prisma = require('./database');

async function testarConexao() {
  try {
    await prisma.$connect();

    console.log('Conexão com PostgreSQL realizada com sucesso!');
  } catch (error) {
    console.error('Erro na conexão:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testarConexao();
