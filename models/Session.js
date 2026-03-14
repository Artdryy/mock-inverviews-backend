const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  titulo: {
    type: String,
    required: [true, 'El título de la sesión es obligatorio'],
    trim: true
  },
  descripcion: {
    type: String,
    default: ''
  },
  fechaHora: {
    type: Date,
    required: [true, 'La fecha y hora de la sesión son obligatorias']
  },
  limiteCancelacion: {
    type: Date,
    required: [true, 'Debes establecer un límite para cancelar el registro']
  },
  tipo: {
    type: String,
    enum: ['peer-to-peer', 'interviewer-led'],
    default: 'peer-to-peer'
  },
  estado: {
    type: String,
    enum: ['abierta', 'emparejada', 'finalizada', 'cancelada'],
    default: 'abierta'
  },
  creadoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', 
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Session', sessionSchema);