const Match = require('../models/Match');
const Registration = require('../models/Registration');
const Session = require('../models/Session');

// Algoritmo de Fisher-Yates para mezclar un arreglo aleatoriamente
const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// @desc    Generar emparejamientos (Shuffle) para una sesión
// @route   POST /api/matches/session/:id/shuffle
// @access  Privado / Solo Admin
const generateMatches = async (req, res) => {
  try {
    const sessionId = req.params.id;
    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ mensaje: 'Sesión no encontrada' });
    }
    const registrations = await Registration.find({ session: sessionId }).populate('user', '_id');
    if (registrations.length < 2) {
      return res.status(400).json({ mensaje: 'No hay suficientes usuarios para hacer emparejamientos (mínimo 2)' });
    }
    await Match.deleteMany({ session: sessionId });
    
    const userIds = registrations.map(reg => reg.user._id);
    const shuffledUsers = shuffleArray(userIds);
    const matchesToCreate = [];

    for (let i = 0; i < shuffledUsers.length; i += 2) {
      if (i + 1 < shuffledUsers.length) {
        matchesToCreate.push({
          session: sessionId,
          user1: shuffledUsers[i],
          user2: shuffledUsers[i + 1],
          tipo: session.tipo
        });
      } else {
        matchesToCreate.push({
          session: sessionId,
          user1: shuffledUsers[i],
          user2: shuffledUsers[0], 
          tipo: session.tipo
        });
      }
    }

    const createdMatches = await Match.insertMany(matchesToCreate);

    session.estado = 'emparejada';
    await session.save();

    res.status(201).json({ 
      mensaje: 'Emparejamientos generados con éxito', 
      totalPares: createdMatches.length,
      matches: createdMatches 
    });

  } catch (error) {
    res.status(500).json({ mensaje: 'Error al generar los emparejamientos', error: error.message });
  }
};

// @desc    Obtener mi compañero asignado en una sesión específica
// @route   GET /api/matches/session/:id/my-match
// @access  Privado
const getMyMatch = async (req, res) => {
  try {
    const sessionId = req.params.id;
    const userId = req.user._id;

    const match = await Match.findOne({
      session: sessionId,
      $or: [{ user1: userId }, { user2: userId }]
    })
    .populate('user1', 'nombre email cvPath profilePic skills bio')
    .populate('user2', 'nombre email cvPath profilePic skills bio');

    if (!match) {
      return res.status(404).json({ mensaje: 'Aún no se te ha asignado un compañero para esta sesión.' });
    }

    const amIUser1 = match.user1._id.toString() === userId.toString();
    const partner = amIUser1 ? match.user2 : match.user1;

    res.json({
      matchId: match._id,
      enlaceReunion: match.enlaceReunion,
      partner: partner
    });

  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener tu compañero', error: error.message });
  }
};

module.exports = {
  generateMatches,
  getMyMatch
};