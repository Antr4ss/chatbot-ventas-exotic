 require('dotenv').config();
const express          = require('express');
const { askClaude }    = require('../services/claude');
const { sendMessage }  = require('../services/messenger');
const { sendReply } = require('../services/messenger');
const router           = express.Router();

// Meta verifica el webhook al registrarlo
router.get('/', (req, res) => {
  const mode      = req.query['hub.mode'];
  const token     = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
    console.log('Webhook verificado');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Recibe los mensajes entrantes de Messenger
router.post('/', async (req, res) => {
  res.sendStatus(200); // Meta requiere respuesta inmediata o reintenta

  const body = req.body;
  if (body.object !== 'page') return;

  for (const entry of body.entry) {
    const events = entry.messaging || [];

    for (const event of events) {
      // Ignorar postbacks, reacciones, etc. — solo texto
      if (!event.message?.text) continue;

      // Ignorar mensajes enviados por la propia página (eco)
      if (event.message.is_echo) continue;

      const senderId = event.sender.id;
      const userText = event.message.text;

      try {
        const reply = await askClaude(userText);
        await sendReply(senderId, reply);
      } catch (err) {
        console.error('Error procesando mensaje:', err.message);
        // Notifica al usuario que algo falló en lugar de silencio
        await sendReply(senderId, 'Lo siento, tuve un problema. Intenta de nuevo en un momento.');
      }
    }
  }
});

module.exports = router;
