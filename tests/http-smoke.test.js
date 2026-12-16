import assert from 'node:assert/strict';
import { it } from 'node:test';

const API_BASE_URL = process.env.API_BASE_URL ?? 'http://localhost:3000';
const FRONTEND_BASE_URL = process.env.FRONTEND_BASE_URL ?? 'http://localhost:5173'; // or 5173 for local development and 8080 for 

it('GET /health returns a healthy database status', async () => {
  const url = new URL('/health', API_BASE_URL);

  const response = await fetch(url);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.status, 'OK');
  assert.equal(body.database, 'Connected');
});

it('GET / returns the SignalLead frontend HTML', async () => {
  const url = new URL('/', FRONTEND_BASE_URL);

  const response = await fetch(url);
  const contentType = response.headers.get('content-type') ?? '';
  const body = await response.text();

  assert.equal(response.status, 200);
  assert.match(contentType, /text\/html/);
  assert.match(body, /<title>SignalLead<\/title>/i);
});
