
const workload = __ENV.WORKLOAD || 'closed';
const smoke = __ENV.SMOKE === 'true';

// Limites gerais definidos no trabalho.
const thresholds = {
  http_req_duration: ['avg<400'],
  http_req_failed: ['rate<0.01'],

  // Limites individuais de latência média por endpoint.
  'endpoint_duration{endpoint:get_products}': ['avg<400'],
  'endpoint_duration{endpoint:search_products}': ['avg<400'],
  'endpoint_duration{endpoint:get_orders}': ['avg<400'],

  // Limites individuais de taxa de sucesso por endpoint.
  'endpoint_success{endpoint:get_products}': ['rate>0.99'],
  'endpoint_success{endpoint:search_products}': ['rate>0.99'],
  'endpoint_success{endpoint:get_orders}': ['rate>0.99'],
};

// Configuração do modelo fechado.
let testOptions = {
  scenarios: {
    closed_model: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '30s', target: 5 },
        { duration: '1m', target: 10 },
        { duration: '1m', target: 20 },
        { duration: '30s', target: 5 },
        { duration: '30s', target: 0 },
      ],
    },
  },
  thresholds,
};

// Configuração do modelo aberto.
if (workload === 'open') {
  testOptions = {
    scenarios: {
      open_model: {
        executor: 'ramping-arrival-rate',
        startRate: 5,
        timeUnit: '1s',
        preAllocatedVUs: 10,
        maxVUs: 100,
        stages: [
          { duration: '30s', target: 10 },
          { duration: '1m', target: 30 },
          { duration: '1m', target: 60 },
          { duration: '1m', target: 100 },
          { duration: '30s', target: 0 },
        ],
      },
    },
    thresholds,
  };
}

// Configuração de validação rápida.
if (smoke) {
  testOptions = {
    vus: 1,
    iterations: 1,
    thresholds,
  };
}

// Exporta as configurações para o arquivo principal.
export const options = testOptions;
