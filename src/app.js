require('dotenv').config();
const express    = require('express');
const connectDB  = require('./config/db');
const webhookRouter  = require('./routes/webhook');
const authRouter     = require('./routes/auth');
const productsRouter = require('./routes/products');

const app = express();
app.use(express.json());

// Rutas públicas
app.use('/webhook', webhookRouter);
app.use('/auth', authRouter);

// Rutas protegidas
app.use('/admin/products', productsRouter);

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));
});