const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: true
  },
  estado: {
    type: String,
    enum: ['registrado', 'cancelado'],
    default: 'registrado'
  }
}, {
  timestamps: true
});

registrationSchema.index({ user: 1, session: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);