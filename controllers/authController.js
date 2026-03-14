const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generarToken = (id, rol) => {
  return jwt.sign({ id, rol }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Registrar un nuevo usuario
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    // 1. Verificar si el usuario ya existe
    const usuarioExiste = await User.findOne({ email });
    if (usuarioExiste) {
      return res.status(400).json({ mensaje: 'El correo ya está registrado' });
    }

    // 2. Crear el usuario
    const user = await User.create({
      nombre,
      email,
      password
    });

    // 3. Devolver respuesta exitosa con el token
    res.status(201).json({
      _id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
      token: generarToken(user._id, user.rol)
    });

  } catch (error) {
    res.status(500).json({ mensaje: 'Error en el servidor al registrar', error: error.message });
  }
};

// @desc    Iniciar sesión (Login)
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Buscar al usuario por correo
    const user = await User.findOne({ email });

    // 2. Si no existe, o la contraseña es incorrecta
    if (!user || !(await user.compararPassword(password))) {
      return res.status(401).json({ mensaje: 'Credenciales inválidas' });
    }

    // 3. Verificar si el usuario está bloqueado por un administrador
    if (user.isBlocked) {
      return res.status(403).json({ mensaje: 'Tu cuenta ha sido bloqueada. Contacta a un administrador.' });
    }

    // 4. Si todo está bien, devolver los datos y el token
    res.json({
      _id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
      profilePic: user.profilePic,
      token: generarToken(user._id, user.rol)
    });

  } catch (error) {
    res.status(500).json({ mensaje: 'Error en el servidor al iniciar sesión', error: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser
};