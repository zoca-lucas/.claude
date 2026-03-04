const { sendMessage, sendTypingOn, getUserName } = require('./messenger');
const { generateResponse } = require('./ai-responder');

// Delay natural antes de responder (parece mais humano)
const DELAY_MS = 2000;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function handleMessage(event) {
  const senderId = event.sender.id;
  const messageText = event.message.text;

  console.log(`Mensagem recebida de ${senderId}: "${messageText}"`);

  // Mostra "digitando..." pro comprador
  await sendTypingOn(senderId);

  // Busca nome do comprador
  const buyerName = await getUserName(senderId);

  // Pequeno delay pra parecer natural
  await delay(DELAY_MS);

  // Gera resposta persuasiva com IA
  const response = await generateResponse(messageText, senderId, buyerName);

  console.log(`Resposta gerada para ${buyerName || senderId}: "${response}"`);

  // Envia resposta
  await sendMessage(senderId, response);
}

module.exports = { handleMessage };
