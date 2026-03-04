require('dotenv').config();
const express = require('express');
const { webhookVerify, webhookEvent } = require('./webhook');

const app = express();
app.use(express.json());

// Webhook do Facebook
app.get('/webhook', webhookVerify);
app.post('/webhook', webhookEvent);

// Health check (Render usa pra saber se o app tá vivo)
app.get('/', (_req, res) => res.send('Marketplace Agent rodando!'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
