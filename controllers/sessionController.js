const Session = require('../models/Session');
const Registration = require('../models/Registration');

// @desc    Crear una nueva sesión de Mock Interview
// @route   POST /api/sessions
// @access  Privado / Solo Admin
const createSession = async (req, res) => {
  try {
    const { titulo, descripcion, fechaHora, limiteCancelacion, tipo } = req.body;

    const session = await Session.create({
      titulo,
      descripcion,
      fechaHora,
      limiteCancelacion,
      tipo,
      creadoPor: req.user._id 
    });

    res.status(201).json(session);
  } catch (error) {
    res.status(400).json({ mensaje: 'Error al crear la sesión', error: error.message });
  }
};

// @desc    Obtener todas las sesiones (para el dashboard/kanban)
// @route   GET /api/sessions
// @access  Privado
const getSessions = async (req, res) => {
  try {
    const sessions = await Session.find({}).sort({ fechaHora: 1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener las sesiones', error: error.message });
  }
};

// @desc    Registrarse a una sesión
// @route   POST /api/sessions/:id/register
// @access  Privado
const registerForSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ mensaje: 'Sesión no encontrada' });
    }

    if (session.estado !== 'abierta') {
      return res.status(400).json({ mensaje: `Esta sesión ya no acepta registros (estado actual: ${session.estado})` });
    }

    const existingRegistration = await Registration.findOne({ user: req.user._id, session: session._id });
    if (existingRegistration) {
      return res.status(400).json({ mensaje: 'Ya estás registrado en esta sesión' });
    }

    const registration = await Registration.create({
      user: req.user._id,
      session: session._id
    });

    res.status(201).json({ mensaje: 'Inscripción exitosa', registration });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al registrarse', error: error.message });
  }
};

// @desc    Cancelar la inscripción a una sesión
// @route   DELETE /api/sessions/:id/register
// @access  Privado
const cancelRegistration = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ mensaje: 'Sesión no encontrada' });
    }

    if (new Date() > new Date(session.limiteCancelacion)) {
      return res.status(403).json({ 
        mensaje: 'El límite de tiempo para cancelar ha pasado. Ya estás contemplado para los emparejamientos.' 
      });
    }

    const registration = await Registration.findOne({ user: req.user._id, session: session._id });
    
    if (!registration) {
      return res.status(400).json({ mensaje: 'No estás registrado en esta sesión' });
    }

    await Registration.findByIdAndDelete(registration._id);

    res.json({ mensaje: 'Inscripción cancelada con éxito' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al cancelar la inscripción', error: error.message });
  }
};

module.exports = {
  createSession,
  getSessions,
  registerForSession,
  cancelRegistration
};