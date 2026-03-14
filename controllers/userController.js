const User = require('../models/User');

// @desc    Obtener datos del perfil del usuario logueado
// @route   GET /api/users/profile
// @access  Privado (Requiere Token)
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        _id: user._id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        cvPath: user.cvPath,
        profilePic: user.profilePic,
        bio: user.bio,
        skills: user.skills
      });
    } else {
      res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener el perfil', error: error.message });
  }
};

// @desc    Subir o actualizar el CV del usuario
// @route   POST /api/users/upload-cv
// @access  Privado
const uploadUserCV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ mensaje: 'Por favor sube un archivo PDF' });
    }

    const cvPath = req.file.path.replace(/\\/g, '/');
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { cvPath: `/${cvPath}` }, 
      { new: true } 
    ).select('-password');

    res.json({ mensaje: 'CV subido exitosamente', user });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al guardar la ruta del CV', error: error.message });
  }
};

// @desc    Subir o actualizar la foto de perfil
// @route   POST /api/users/upload-avatar
// @access  Privado
const uploadUserAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ mensaje: 'Por favor sube una imagen' });
    }

    const avatarPath = req.file.path.replace(/\\/g, '/');

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profilePic: `/${avatarPath}` },
      { new: true }
    ).select('-password');

    res.json({ mensaje: 'Foto de perfil actualizada exitosamente', user });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al guardar la foto de perfil', error: error.message });
  }
};

// ==========================================
// FUNCIONES DE ADMINISTRADOR
// ==========================================

// @desc    Obtener todos los usuarios
// @route   GET /api/users
// @access  Privado / Solo Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener los usuarios', error: error.message });
  }
};

// @desc    Eliminar un usuario
// @route   DELETE /api/users/:id
// @access  Privado / Solo Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      await User.findByIdAndDelete(req.params.id);
      res.json({ mensaje: 'Usuario eliminado correctamente' });
    } else {
      res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar el usuario', error: error.message });
  }
};

// @desc    Actualizar el rol de un usuario
// @route   PUT /api/users/:id/role
// @access  Privado / Solo Admin
const updateUserRole = async (req, res) => {
  try {
    const { rol } = req.body;
    const user = await User.findById(req.params.id);

    if (user) {
      if (!['user', 'interviewer', 'admin'].includes(rol)) {
        return res.status(400).json({ mensaje: 'Rol no válido' });
      }

      user.rol = rol;
      const updatedUser = await user.save();
      
      res.json({
        _id: updatedUser._id,
        nombre: updatedUser.nombre,
        rol: updatedUser.rol,
        mensaje: `Rol actualizado a ${rol}`
      });
    } else {
      res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar el rol', error: error.message });
  }
};

// @desc    Bloquear o Desbloquear un usuario
// @route   PUT /api/users/:id/block
// @access  Privado / Solo Admin
const toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      user.isBlocked = !user.isBlocked;
      await user.save();
      
      const estado = user.isBlocked ? 'bloqueado' : 'desbloqueado';
      res.json({ mensaje: `El usuario ha sido ${estado} exitosamente` });
    } else {
      res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al cambiar el estado de bloqueo', error: error.message });
  }
};

module.exports = {
  getUserProfile,
  uploadUserCV,
  uploadUserAvatar,
  getUsers,
  deleteUser,
  updateUserRole,
  toggleBlockUser
};