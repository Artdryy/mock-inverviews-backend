const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Asegurarnos de que las carpetas existan de forma automática
const cvsDir = 'uploads/cvs/';
const avatarsDir = 'uploads/avatars/';
if (!fs.existsSync(cvsDir)) fs.mkdirSync(cvsDir, { recursive: true });
if (!fs.existsSync(avatarsDir)) fs.mkdirSync(avatarsDir, { recursive: true });

// Configuración de almacenamiento
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (file.fieldname === 'cv') {
      cb(null, cvsDir);
    } else if (file.fieldname === 'avatar') {
      cb(null, avatarsDir);
    } else {
      cb(new Error('Campo de archivo no válido'), false);
    }
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, req.user._id + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Filtro de seguridad para aceptar solo los formatos correctos
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'cv') {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos PDF para el CV'), false);
    }
  } else if (file.fieldname === 'avatar') {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes para la foto de perfil'), false);
    }
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 
  }
});

module.exports = upload;