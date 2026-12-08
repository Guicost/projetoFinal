
const prisma = require('../database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

function gerarToken(usuario) {
  return jwt.sign(
    { id: usuario.id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// Cadastro
async function cadastrar(req, res) {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({
        mensagem: 'Preencha nome, e-mail e senha.'
      });
    }

    if (typeof nome !== 'string' ||
        typeof email !== 'string' ||
        typeof senha !== 'string') {
      return res.status(400).json({
        mensagem: 'Dados inválidos.'
      });
    }

    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim().toLowerCase();

    if (!nomeLimpo || !emailLimpo) {
      return res.status(400).json({
        mensagem: 'Nome e e-mail são obrigatórios.'
      });
    }

    if (nomeLimpo.length > 100 || emailLimpo.length > 150) {
      return res.status(400).json({
        mensagem: 'Nome ou e-mail muito longo.'
      });
    }

    if (senha.length < 8 || senha.length > 72) {
      return res.status(400).json({
        mensagem: 'A senha deve ter entre 8 e 72 caracteres.'
      });
    }

    const usuarioExistente = await prisma.usuario.findUnique({
      where: { email: emailLimpo }
    });

    if (usuarioExistente) {
      return res.status(409).json({
        mensagem: 'Este e-mail já está cadastrado.'
      });
    }

    const senhaHash = await bcrypt.hash(senha, 12);

    const usuario = await prisma.usuario.create({
      data: {
        nome: nomeLimpo,
        email: emailLimpo,
        senhaHash
      },
      select: {
        id: true,
        nome: true,
        email: true,
        createdAt: true
      }
    });

    const token = gerarToken(usuario);

    return res.status(201).json({
      mensagem: 'Usuário cadastrado com sucesso.',
      token,
      usuario
    });

  } catch (error) {
    console.error('Erro no cadastro:', error);

    return res.status(500).json({
      mensagem: 'Erro ao cadastrar usuário.'
    });
  }
}

// Login
async function login(req, res) {
  try {
    const { email, senha } = req.body;

    if (
      typeof email !== 'string' ||
      typeof senha !== 'string' ||
      !email.trim() ||
      !senha
    ) {
      return res.status(400).json({
        mensagem: 'Informe e-mail e senha.'
      });
    }

    const usuario = await prisma.usuario.findUnique({
      where: {
        email: email.trim().toLowerCase()
      }
    });

    if (!usuario) {
      return res.status(401).json({
        mensagem: 'E-mail ou senha incorretos.'
      });
    }

    const senhaValida = await bcrypt.compare(
      senha,
      usuario.senhaHash
    );

    if (!senhaValida) {
      return res.status(401).json({
        mensagem: 'E-mail ou senha incorretos.'
      });
    }

    const token = gerarToken(usuario);

    return res.status(200).json({
      mensagem: 'Login realizado com sucesso.',
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email
      }
    });

  } catch (error) {
    console.error('Erro no login:', error);

    return res.status(500).json({
      mensagem: 'Erro ao realizar login.'
    });
  }
}

// Consultar usuário autenticado
async function perfil(req, res) {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: { id: req.usuarioId },
      select: {
        id: true,
        nome: true,
        email: true,
        createdAt: true
      }
    });

    if (!usuario) {
      return res.status(404).json({
        mensagem: 'Usuário não encontrado.'
      });
    }

    return res.json(usuario);

  } catch (error) {
    console.error('Erro ao consultar perfil:', error);

    return res.status(500).json({
      mensagem: 'Erro ao consultar perfil.'
    });
  }
}

module.exports = {
  cadastrar,
  login,
  perfil
};
