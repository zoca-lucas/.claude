const GRAPH_API = 'https://graph.facebook.com/v21.0/me';

// Envia mensagem de texto para o comprador
async function sendMessage(recipientId, text) {
  const res = await fetch(`${GRAPH_API}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      recipient: { id: recipientId },
      message: { text },
      access_token: process.env.FACEBOOK_PAGE_ACCESS_TOKEN,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    console.error('Erro ao enviar mensagem:', err);
  }
}

// Mostra indicador de "digitando..." pro comprador
async function sendTypingOn(recipientId) {
  await fetch(`${GRAPH_API}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      recipient: { id: recipientId },
      sender_action: 'typing_on',
      access_token: process.env.FACEBOOK_PAGE_ACCESS_TOKEN,
    }),
  }).catch(() => {});
}

// Busca nome do comprador pelo perfil
async function getUserName(userId) {
  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${userId}?fields=first_name&access_token=${process.env.FACEBOOK_PAGE_ACCESS_TOKEN}`
    );
    if (res.ok) {
      const data = await res.json();
      return data.first_name || null;
    }
  } catch {
    // Se não conseguir, retorna null — não é crítico
  }
  return null;
}

module.exports = { sendMessage, sendTypingOn, getUserName };
