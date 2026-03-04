// Armazena histórico de conversas em memória
// Chave: senderId, Valor: array de mensagens
const conversations = new Map();

const MAX_MESSAGES = 20; // Máximo de mensagens por conversa
const TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

function getHistory(senderId) {
  const conv = conversations.get(senderId);
  if (!conv) return [];
  // Limpa conversa expirada
  if (Date.now() - conv.updatedAt > TTL_MS) {
    conversations.delete(senderId);
    return [];
  }
  return conv.messages;
}

function addMessage(senderId, role, text) {
  let conv = conversations.get(senderId);
  if (!conv) {
    conv = { messages: [], updatedAt: Date.now() };
    conversations.set(senderId, conv);
  }
  conv.messages.push({ role, text, timestamp: Date.now() });
  conv.updatedAt = Date.now();
  // Mantém apenas as últimas N mensagens
  if (conv.messages.length > MAX_MESSAGES) {
    conv.messages = conv.messages.slice(-MAX_MESSAGES);
  }
}

// Limpa conversas expiradas periodicamente (a cada hora)
setInterval(() => {
  const now = Date.now();
  for (const [id, conv] of conversations) {
    if (now - conv.updatedAt > TTL_MS) {
      conversations.delete(id);
    }
  }
}, 60 * 60 * 1000);

module.exports = { getHistory, addMessage };
