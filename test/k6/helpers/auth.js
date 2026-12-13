
import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';

// Carrega os dados externos uma única vez, compartilhando-os entre os VUs.
const users = new SharedArray('users', function () {
  return JSON.parse(open('../data/users.json'));
});

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

export function authenticate() {
  const userData = users[0];

  // Gera um e-mail único para não repetir cadastros entre execuções.
  const uniqueEmail = `k6_${Date.now()}_${Math.floor(Math.random() * 1000000)}@teste.com`;

  const registerPayload = JSON.stringify({
    name: userData.name,
    email: uniqueEmail,
    password: userData.password,
  });

  const headers = {
    'Content-Type': 'application/json',
  };

  // Primeiro cadastra um usuário exclusivo para este teste.
  const registerResponse = http.post(
    `${BASE_URL}/auth/register`,
    registerPayload,
    { headers, tags: { endpoint: 'auth_register' } }
  );

  check(registerResponse, {
    'cadastro retornou HTTP 201': (response) => response.status === 201,
  });

  if (registerResponse.status !== 201) {
    throw new Error(`Falha no cadastro: HTTP ${registerResponse.status}`);
  }

  // Realiza o login com o usuário recém-cadastrado.
  const loginResponse = http.post(
    `${BASE_URL}/auth/login`,
    JSON.stringify({
      email: uniqueEmail,
      password: userData.password,
    }),
    { headers, tags: { endpoint: 'auth_login' } }
  );

  check(loginResponse, {
    'login retornou HTTP 200': (response) => response.status === 200,
    'login retornou um token': (response) => Boolean(response.json('token')),
  });

  if (loginResponse.status !== 200 || !loginResponse.json('token')) {
    throw new Error('Não foi possível obter o token de autenticação.');
  }

  // O token será disponibilizado para as iterações do teste.
  return {
    token: loginResponse.json('token'),
  };
}
