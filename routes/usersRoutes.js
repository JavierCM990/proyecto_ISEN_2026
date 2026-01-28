const express = require('express');
const router = express.Router();
const usersController = require('../controllers/usersController');
const multer = require('multer');

// Configuración de multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix)
  },
});

const fileFilter = (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if(allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Solo se permiten imágenes'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 2 * 1024 * 1024 }
});

// Mostrar todos los usuarios
router.get('/', usersController.user_index);

// Crear usuario
router.get('/create', usersController.user_create_get);
router.post('/create', upload.single('imagenPerfil'), usersController.user_create_post);

// Editar usuario
router.get('/editar/:id', usersController.user_edit_get);
router.post('/editar/:id', upload.single('imagenPerfil'), usersController.user_edit_post);

// Borrar usuario
router.delete('/:id', usersController.user_delete);

module.exports = router;
