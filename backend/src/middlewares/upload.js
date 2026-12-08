
    const multer = require('multer');
    const path = require('path');
    const fs = require('fs');
    const crypto = require('crypto');

    const pastaUploads = path.join(__dirname, '../../uploads');

    if (!fs.existsSync(pastaUploads)) {
    fs.mkdirSync(pastaUploads, { recursive: true });
    }

    const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, pastaUploads);
    },

    filename: (req, file, cb) => {
        const extensao = path.extname(file.originalname).toLowerCase();
        const nomeArquivo = `${crypto.randomUUID()}${extensao}`;

        cb(null, nomeArquivo);
    }
    });

    const filtrarImagem = (req, file, cb) => {
    const extensoesPermitidas = ['.jpg', '.jpeg', '.png', '.webp', '.heic'];

    const extensao = path.extname(file.originalname).toLowerCase();

    const tiposPermitidos = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/heic',
        'image/heif'
    ];

    const extensaoValida = extensoesPermitidas.includes(extensao);
    const tipoValido = tiposPermitidos.includes(file.mimetype);

    if (extensaoValida && tipoValido) {
        return cb(null, true);
    }

    console.log('Arquivo rejeitado:', {
        nome: file.originalname,
        tipo: file.mimetype
    });

    cb(new Error('Formato de imagem não permitido.'));
    };

    const upload = multer({
    storage,
    fileFilter: filtrarImagem,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
    });

    module.exports = upload;
