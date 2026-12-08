import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import app from '../server.js';

describe('Health & 404 routes', () => {
  it('GET /api/health returns status ok', async () => {
    const res = await request(app).get('/api/health');

    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: 'ok' });
  });

  it('GET unknown route returns 404 JSON error', async () => {
    const res = await request(app).get('/api/does-not-exist');

    assert.equal(res.status, 404);
    assert.match(res.body.message, /Not Found - \/api\/does-not-exist/);
  });
});

