const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: true
  },
  user1: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }, 
  user2: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }, 
  tipo: {
    type: String,
    enum: ['peer-to-peer', 'interviewer-led'],
    required: true
  },
  enlaceReunion: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

matchSchema.index({ session: 1, user1: 1 }, { unique: true });
matchSchema.index({ session: 1, user2: 1 }, { unique: true });

module.exports = mongoose.model('Match', matchSchema);