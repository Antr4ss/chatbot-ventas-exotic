 const axios = require('axios');

const BASE_URL = 'https://graph.facebook.com/v19.0/me';

// Construye el header de autenticación reutilizable
function getParams() {
  return { access_token: process.env.PAGE_ACCESS_TOKEN };
}

// Muestra u oculta el indicador de escritura
async function setTyping(recipientId, on = true) {
  await axios.post(
    `${BASE_URL}/messages`,
    {
      recipient: { id: recipientId },
      sender_action: on ? 'typing_on' : 'typing_off',
    },
    { params: getParams() }
  );
}

// Marca el mensaje del usuario como "visto"
async function markSeen(recipientId) {
  await axios.post(
    `${BASE_URL}/messages`,
    {
      recipient: { id: recipientId },
      sender_action: 'mark_seen',
    },
    { params: getParams() }
  );
}

// Envía un mensaje de texto al usuario
async function sendMessage(recipientId, text) {
  await axios.post(
    `${BASE_URL}/messages`,
    {
      recipient: { id: recipientId },
      message: { text },
    },
    { params: getParams() }
  );
}

// Flujo completo: visto → typing → respuesta
async function sendReply(recipientId, text) {
  try {
    await markSeen(recipientId);
    await setTyping(recipientId, true);
    // Pequeña pausa para que el typing indicator se vea natural
    await new Promise(r => setTimeout(r, 800));
    await setTyping(recipientId, false);
    await sendMessage(recipientId, text);
  } catch (err) {
    console.error('Error enviando mensaje a Messenger:', err.message);
    throw err;
  }
}

module.exports = { sendMessage, sendReply, setTyping, markSeen };
