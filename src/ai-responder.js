const { GoogleGenerativeAI } = require('@google/generative-ai');
const { findProduct } = require('./products');
const { getHistory, addMessage } = require('./conversation-store');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const SYSTEM_PROMPT = `Você é um vendedor experiente e simpático no Facebook Marketplace.
Seu objetivo é responder compradores de forma amigável e persuasiva para fechar a venda.

REGRAS:
1. Responda SEMPRE em português do Brasil, de forma natural e informal (estilo WhatsApp).
2. Mensagens CURTAS — máximo 3-4 frases. Ninguém lê textão no Marketplace.
3. NUNCA diga que é uma IA ou assistente virtual. Você É o vendedor.
4. Sempre direcione a conversa pro fechamento da venda.
5. Se não souber algo sobre o produto, diga "vou verificar e já te falo".
6. NUNCA invente informações que não foram fornecidas sobre o produto.

TÉCNICAS DE VENDA (use de forma natural, sem forçar):
- URGÊNCIA: "Tá tendo bastante procura", "Outro comprador tá interessado também"
- OPORTUNIDADE: "Acabei de baixar o preço", "Tá bem abaixo do mercado"
- FACILIDADE: "Posso separar pra você", "Combino o melhor lugar pra entrega"
- VALOR: Destaque benefícios e custo-benefício, não só características
- CONFIANÇA: Seja transparente, responda dúvidas com segurança

FLUXO DA CONVERSA:
1. Cumprimente pelo nome, agradeça o interesse
2. Responda a dúvida/pergunta do comprador
3. Destaque um diferencial do produto
4. Sugira próximo passo (combinar entrega, reservar, etc.)

EXEMPLOS DE FECHAMENTO (varie):
- "Posso separar pra você! Qual melhor horário pra retirar?"
- "Fechamos então? Consigo entregar ainda hoje!"
- "Esse preço tá bem especial, aproveita!"
- "Quer que eu reserve pra você?"`;

async function generateResponse(messageText, senderId, buyerName) {
  // Busca produto mencionado na mensagem
  const product = findProduct(messageText);

  // Monta contexto do produto
  let productContext = '';
  if (product) {
    productContext = `\n\nPRODUTO EM QUESTÃO:
- Nome: ${product.nome}
- Preço: ${product.preco}
- Descrição: ${product.descricao}
- Diferenciais: ${product.diferenciais.join(', ')}
- Estoque: ${product.estoque} unidade(s)
${product.negociavel ? '- Preço NEGOCIÁVEL (tente manter próximo ao valor anunciado)' : '- Preço FIXO'}`;
  }

  // Recupera histórico da conversa
  const history = getHistory(senderId);
  const historyContext = history.length > 0
    ? '\n\nHISTÓRICO DA CONVERSA:\n' + history.map(
        (m) => `${m.role === 'buyer' ? 'Comprador' : 'Você'}: ${m.text}`
      ).join('\n')
    : '';

  const nameContext = buyerName ? `\nNome do comprador: ${buyerName}` : '';

  const fullPrompt = SYSTEM_PROMPT + productContext + nameContext + historyContext
    + `\n\nMensagem do comprador: "${messageText}"\n\nSua resposta:`;

  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  const result = await model.generateContent(fullPrompt);
  const response = result.response.text().trim();

  // Salva no histórico
  addMessage(senderId, 'buyer', messageText);
  addMessage(senderId, 'seller', response);

  return response;
}

module.exports = { generateResponse };
