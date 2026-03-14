const express = require('express');
const router = express.Router();
const { 
  getUserProfile, 
  uploadUserCV, 
  uploadUserAvatar,
  getUsers,
  deleteUser,
  updateUserRole,
  toggleBlockUser
} = require('../controllers/userController');
const { protect, admin } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

// Ruta para obtener el perfil del usuario: GET /api/users/profile
router.get('/profile', protect, getUserProfile);

// Ruta para subir CV: POST /api/users/upload-cv
router.post('/upload-cv', protect, upload.single('cv'), uploadUserCV);

// Ruta para subir Foto de Perfil: POST /api/users/upload-avatar
router.post('/upload-avatar', protect, upload.single('avatar'), uploadUserAvatar);

// ==========================================
// RUTAS DE ADMINISTRADOR
// ==========================================

// Obtener todos los usuarios
router.get('/', protect, admin, getUsers);

// Eliminar un usuario por ID
router.delete('/:id', protect, admin, deleteUser);

// Cambiar el rol de un usuario
router.put('/:id/role', protect, admin, updateUserRole);

// Bloquear / Desbloquear usuario
router.put('/:id/block', protect, admin, toggleBlockUser);

module.exports = router;