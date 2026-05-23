import { test, expect } from '@playwright/test';
import { ApiClient } from '../../utils/apiClient';
import { validateSchema } from '../../utils/schemaValidator';
import {
  assertStatusCode,
  assertSuccessResponse,
  assertResponseTime,
  assertHasKeys,
} from '../../utils/assertions';
import { API_BASE_URL } from '../../config/env.config';
import schemas from '../../test-data/schemas.json';
import users from '../../test-data/users.json';

/**
 * Users API — reqres.in
 * Covers: GET list, GET single, POST, PUT, PATCH, DELETE,
 *         auth (login/register), 4xx errors, schema validation,
 *         response-time assertions.
 */

test.describe('GET Users', () => {
  let client: ApiClient;
  test.beforeEach(async ({ request }) => { client = new ApiClient(request, API_BASE_URL); });

  test('GET /users — returns paginated list matching schema', async () => {
    const { response, durationMs } = await client.get('/users', { params: { page: '1' } });
    await assertSuccessResponse(response);
    assertResponseTime(durationMs, 5000);
    const body = await response.json();
    validateSchema(body, schemas.usersListSchema, 'GET /users');
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.page).toBe(1);
  });

  test('GET /users/:id — returns single user matching schema', async () => {
    const { response, durationMs } = await client.get('/users/2');
    await assertStatusCode(response, 200);
    assertResponseTime(durationMs, 5000);
    const body = await response.json();
    validateSchema(body, schemas.userSchema, 'GET /users/2');
    expect(body.data.id).toBe(2);
    expect(body.data.email).toBeTruthy();
  });

  test('GET /users/:id — 404 for non-existent user', async () => {
    const { response } = await client.get('/users/9999');
    await assertStatusCode(response, 404);
  });

  test('GET /users — pagination works (page 1 vs page 2 differ)', async () => {
    const { response: r1 } = await client.get('/users', { params: { page: '1' } });
    const { response: r2 } = await client.get('/users', { params: { page: '2' } });
    const b1 = await r1.json();
    const b2 = await r2.json();
    expect(b1.page).toBe(1);
    expect(b2.page).toBe(2);
    expect(b1.data[0].id).not.toBe(b2.data[0].id);
  });

  test('GET /users — response includes correct Content-Type', async () => {
    const { response } = await client.get('/users');
    expect(response.headers()['content-type']).toContain('application/json');
  });
});

test.describe('POST / PUT / PATCH / DELETE Users', () => {
  let client: ApiClient;
  test.beforeEach(async ({ request }) => { client = new ApiClient(request, API_BASE_URL); });

  test('POST /users — creates user, returns 201 with schema', async () => {
    const payload = { name: 'Pranav Kumar', job: 'SDET' };
    const { response, durationMs } = await client.post('/users', payload);
    await assertStatusCode(response, 201);
    assertResponseTime(durationMs, 5000);
    const body = await response.json();
    validateSchema(body, schemas.createUserSchema, 'POST /users');
    expect(body.name).toBe(payload.name);
    expect(body.job).toBe(payload.job);
    expect(body.id).toBeTruthy();
    // createdAt should be a valid date
    expect(isNaN(new Date(body.createdAt).getTime())).toBe(false);
  });

  test('PUT /users/:id — full update returns 200 with updatedAt', async () => {
    const { response } = await client.put('/users/2', { name: 'Updated User', job: 'Lead SDET' });
    await assertStatusCode(response, 200);
    const body = await response.json();
    expect(body.name).toBe('Updated User');
    assertHasKeys(body, ['name', 'job', 'updatedAt']);
  });

  test('PATCH /users/:id — partial update returns 200', async () => {
    const { response } = await client.patch('/users/2', { job: 'Staff Engineer' });
    await assertStatusCode(response, 200);
    const body = await response.json();
    expect(body.job).toBe('Staff Engineer');
    expect(body.updatedAt).toBeTruthy();
  });

  test('DELETE /users/:id — returns 204 with empty body', async () => {
    const { response } = await client.delete('/users/2');
    await assertStatusCode(response, 204);
    expect(await response.text()).toBe('');
  });
});

test.describe('Authentication API', () => {
  let client: ApiClient;
  test.beforeEach(async ({ request }) => { client = new ApiClient(request, API_BASE_URL); });

  test('POST /login — valid credentials return token', async () => {
    const { response, durationMs } = await client.post('/login', {
      email: users.apiUsers[0].email,
      password: users.apiUsers[0].password,
    });
    await assertStatusCode(response, 200);
    assertResponseTime(durationMs, 5000);
    const body = await response.json();
    validateSchema(body, schemas.loginSchema);
    expect(typeof body.token).toBe('string');
    expect(body.token.length).toBeGreaterThan(0);
  });

  test('POST /login — missing password returns 400', async () => {
    const { response } = await client.post('/login', { email: 'eve.holt@reqres.in' });
    await assertStatusCode(response, 400);
    const body = await response.json();
    expect(body.error).toMatch(/Missing password/i);
  });

  test('POST /login — missing email returns 400', async () => {
    const { response } = await client.post('/login', { password: 'pistol' });
    await assertStatusCode(response, 400);
    const body = await response.json();
    expect(body.error).toMatch(/Missing email/i);
  });

  test('POST /register — valid payload returns id and token', async () => {
    const { response } = await client.post('/register', {
      email: users.apiUsers[0].email,
      password: users.apiUsers[0].password,
    });
    await assertStatusCode(response, 200);
    const body = await response.json();
    expect(body.id).toBeTruthy();
    expect(body.token).toBeTruthy();
  });

  test('POST /register — missing password returns 400', async () => {
    const { response } = await client.post('/register', { email: 'sydney@fife.com' });
    await assertStatusCode(response, 400);
    const body = await response.json();
    expect(body.error).toBeTruthy();
  });
});
