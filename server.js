const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json()); 

app.use('/uploads', express.static('uploads'));

// ==========================================
// IMPORTACIÓN DE RUTAS
// ==========================================
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const matchRoutes = require('./routes/matchRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/matches', matchRoutes);

// Ruta de prueba principal
app.get('/', (req, res) => {
  res.send('¡Servidor del equipo Michis funcionando correctamente con todas las rutas!');
});

// ==========================================
// CONEXIÓN A BASE DE DATOS Y ARRANQUE
// ==========================================
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Conectado a la base de datos de MongoDB');
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en el puerto ${PORT}`);
    });
  })
  .catch((error) => console.error('Error conectando a MongoDB:', error));