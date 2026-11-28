// en premier pour charger le .env
import './config/env.js';
import express from 'express';
import cors from 'cors';
import pool from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET manquant dans .env : arrêt du serveur');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;
const origins = (process.env.CORS_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean);

app.use(cors({ origin: origins }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, async () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
  console.log(`CORS autorisé pour : ${origins.join(', ')}`);
  try {
    await pool.query('SELECT 1');
    console.log(`Connecté à MySQL : base ${process.env.DB_NAME} (utilisateur ${process.env.DB_USER})`);
  } catch (error) {
    console.error(`Connexion à MySQL impossible : ${error.message}`);
  }
});
