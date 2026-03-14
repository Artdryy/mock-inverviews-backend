const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'El correo electrónico es obligatorio'],
    unique: true, 
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: [6, 'La contraseña debe tener al menos 6 caracteres']
  },
  rol: {
    type: String,
    enum: ['user', 'interviewer', 'admin'],
    default: 'user'
  },
  cvPath: {
    type: String,
    default: '' 
  },
  profilePic: {
    type: String,
    default: '' 
  },
  bio: {
    type: String,
    default: ''
  },
  skills: {
    type: [String], 
    default: []
  },
  isBlocked: {
    type: Boolean,
    default: false 
  },
  recoveryCode: {
    type: String,
    default: null
  },
  recoveryExpires: {
    type: Date,
    default: null
  }
}, {
  timestamps: true 
});

userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.compararPassword = async function(passwordIngresada) {
  return await bcrypt.compare(passwordIngresada, this.password);
};

module.exports = mongoose.model('User', userSchema);