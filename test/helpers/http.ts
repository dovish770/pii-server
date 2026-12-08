import type { Test as SupertestRequest } from 'supertest';

export function withAuth(request: SupertestRequest): SupertestRequest {
  const token = process.env['API_AUTH_TOKEN'] ?? 'e2e-api-token';

  return request
    .set('Authorization', `Bearer ${token}`)
    .set('auth', token);
}
