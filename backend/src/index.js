require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { initializeDatabase } = require('./config/database');
const routes = require('./routes/index');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3001', process.env.FRONTEND_URL].filter(Boolean), credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.use('/api', routes);
app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

const start = async () => {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`\n  AutoTaller Pro v2 corriendo en http://localhost:${PORT}`);
      console.log(`  API: http://localhost:${PORT}/api\n`);
    });
  } catch (err) {
    console.error('Error al iniciar:', err);
    process.exit(1);
  }
};

start();
