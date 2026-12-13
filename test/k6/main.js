
import { sleep } from 'k6';
import { SharedArray } from 'k6/data';

import { options as testOptions } from './config/options.js';
import { authenticate } from './helpers/auth.js';
import {
  getProducts,
  searchProducts,
  getOrders,
} from './requests/products.js';

// Disponibiliza as configurações do modelo escolhido.
export const options = testOptions;

// Carrega os termos de pesquisa externos e compartilha entre os VUs.
const searchTerms = new SharedArray('search terms', function () {
  return JSON.parse(open('./data/search-terms.json'));
});

// O setup é executado uma única vez antes do início dos cenários.
export function setup() {
  const authentication = authenticate();

  // O token é compartilhado com as iterações do teste.
  return {
    token: authentication.token,
  };
}

// Função principal executada pelos usuários virtuais.
export default function (data) {
  // Consulta a lista de produtos.
  getProducts();

  // Pesquisa produtos usando dados do arquivo externo.
  const term = searchTerms[__ITER % searchTerms.length];
  searchProducts(term);

  // Consulta os pedidos usando o token obtido no setup.
  getOrders(data.token);

  // THINK TIME: simula o intervalo de reflexão entre ações do usuário.
  sleep(1);
}
