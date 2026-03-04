const fs = require('fs');
const path = require('path');

const PRODUCTS_FILE = path.join(__dirname, '..', 'products.json');

function loadProducts() {
  try {
    const data = fs.readFileSync(PRODUCTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    console.warn('products.json não encontrado ou inválido — usando catálogo vazio');
    return [];
  }
}

// Busca produto por palavras-chave na mensagem do comprador
function findProduct(messageText) {
  const products = loadProducts();
  const texto = messageText.toLowerCase();

  // Pontua cada produto pela quantidade de palavras-chave encontradas
  let melhorProduto = null;
  let maiorPontuacao = 0;

  for (const product of products) {
    const pontuacao = (product.palavrasChave || []).filter(
      (kw) => texto.includes(kw.toLowerCase())
    ).length;

    if (pontuacao > maiorPontuacao) {
      maiorPontuacao = pontuacao;
      melhorProduto = product;
    }
  }

  return melhorProduto;
}

// Lista todos os produtos ativos
function listProducts() {
  return loadProducts().filter((p) => p.estoque > 0);
}

module.exports = { findProduct, listProducts };
