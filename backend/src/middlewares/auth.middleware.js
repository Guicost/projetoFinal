
const jwt = require('jsonwebtoken');

function autenticar(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return res.status(401).json({
      mensagem: 'Acesso não autorizado. Faça login.'
    });
  }

  const [tipo, token] = authorization.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({
      mensagem: 'Token de autenticação inválido.'
    });
  }

  try {
    const dados = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.usuarioId = dados.id;

    next();

  } catch (error) {
    return res.status(401).json({
      mensagem: 'Token inválido ou expirado.'
    });
  }
}

module.exports = autenticar;
