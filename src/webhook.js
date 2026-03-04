const { handleMessage } = require('./message-handler');

// GET /webhook — Verificação do Facebook
function webhookVerify(req, res) {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.FACEBOOK_VERIFY_TOKEN) {
    console.log('Webhook verificado com sucesso!');
    return res.status(200).send(challenge);
  }
  console.warn('Falha na verificação do webhook — token inválido');
  return res.sendStatus(403);
}

// POST /webhook — Recebe eventos de mensagem
function webhookEvent(req, res) {
  if (req.body.object !== 'page') {
    return res.sendStatus(404);
  }

  // Responde 200 imediatamente (Facebook exige resposta rápida)
  res.sendStatus(200);

  for (const entry of req.body.entry) {
    const events = entry.messaging || [];
    for (const event of events) {
      // Ignora eco (mensagens enviadas pela própria page)
      if (event.message && event.message.is_echo) continue;
      // Ignora delivery/read receipts
      if (event.delivery || event.read) continue;
      // Processa apenas mensagens de texto
      if (event.message && event.message.text) {
        handleMessage(event).catch((err) =>
          console.error('Erro ao processar mensagem:', err)
        );
      }
    }
  }
}

module.exports = { webhookVerify, webhookEvent };
