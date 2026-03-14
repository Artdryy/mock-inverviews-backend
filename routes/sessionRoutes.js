const express = require('express');
const router = express.Router();
const { createSession, getSessions, registerForSession, cancelRegistration } = require('../controllers/sessionController');
const { protect, admin } = require('../middlewares/authMiddleware');

// Rutas base: /api/sessions
router.route('/')
  .post(protect, admin, createSession) 
  .get(protect, getSessions);          

// Rutas de registro a una sesión específica: /api/sessions/:id/register
router.route('/:id/register')
  .post(protect, registerForSession)    
  .delete(protect, cancelRegistration); 

module.exports = router;