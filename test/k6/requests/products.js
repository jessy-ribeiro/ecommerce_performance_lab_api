
import http from 'k6/http';
import { check } from 'k6';
import {
  endpointDuration,
  endpointSuccess,
  endpointRequests,
} from '../metrics/custom-metrics.js';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

function recordResponse(response, endpointName) {
  // Registra métricas personalizadas de cada requisição.
  endpointDuration.add(response.timings.duration, { endpoint: endpointName });
  endpointSuccess.add(response.status >= 200 && response.status < 400, {
    endpoint: endpointName,
  });
  endpointRequests.add(1, { endpoint: endpointName });
}

export function getProducts() {
  const response = http.get(`${BASE_URL}/products`, {
    tags: { endpoint: 'get_products' },
  });

  check(response, {
    'GET /products retornou HTTP 200': (res) => res.status === 200,
  });

  recordResponse(response, 'get_products');
}

export function searchProducts(searchTerm) {
  const response = http.get(
    `${BASE_URL}/search/products?q=${encodeURIComponent(searchTerm)}`,
    { tags: { endpoint: 'search_products' } }
  );

  check(response, {
    'GET /search/products retornou HTTP 200': (res) => res.status === 200,
  });

  recordResponse(response, 'search_products');
}

export function getOrders(token) {
  const response = http.get(`${BASE_URL}/orders`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    tags: { endpoint: 'get_orders' },
  });

  check(response, {
    'GET /orders retornou HTTP 200': (res) => res.status === 200,
  });

  recordResponse(response, 'get_orders');
}
