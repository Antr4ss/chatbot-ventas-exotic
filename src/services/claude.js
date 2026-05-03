 
const axios   = require('axios');
const Product = require('../models/Product');

async function askClaude(userMessage) {
  // Lee el catálogo en tiempo real desde MongoDB
  const products = await Product.find({ available: true });
  const catalog  = products.map(p =>
    `- ${p.name} | $${p.price.toLocaleString('es-CO')} COP | ${p.category || ''} | ${p.description || ''}`
  ).join('\n');

  const systemPrompt = `Eres el asistente de ventas de una tienda. Responde solo preguntas sobre productos, precios y disponibilidad. Sé breve y amable.\n\nCatálogo actual:\n${catalog}`;

  const response = await axios.post(
    'https://api.anthropic.com/v1/messages',
    {
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }]
    },
    {
      headers: {
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json'
      }
    }
  );

  return response.data.content[0].text;
}

module.exports = { askClaude };