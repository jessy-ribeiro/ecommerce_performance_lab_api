
import { Trend, Rate, Counter } from 'k6/metrics';

// Tempo de resposta individual por endpoint.
export const endpointDuration = new Trend('endpoint_duration', true);

// Taxa de sucesso individual por endpoint.
export const endpointSuccess = new Rate('endpoint_success');

// Quantidade de requisições por endpoint.
export const endpointRequests = new Counter('endpoint_requests');
