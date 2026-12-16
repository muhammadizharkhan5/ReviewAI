import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

import app from '../src/app.js';

describe('ReviewAI API Tests', () => {
  it('GET / should return the welcome response', async () => {
    const response = await request(app).get('/');

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, 'Welcome to ReviewAI API.');
  });

  it('GET /api/health should return healthy status', async () => {
    const response = await request(app).get('/api/health');

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.data.status, 'healthy');
    assert.ok(response.body.data.timestamp);
  });

  it('Unknown routes should return HTTP 404', async () => {
    const response = await request(app).get('/api/invalid');

    assert.equal(response.status, 404);
    assert.equal(response.body.success, false);
    assert.match(response.body.message, /Route not found/);
  });

  it('Invalid JSON should return HTTP 400', async () => {
    const response = await request(app)
      .post('/api/test')
      .set('Content-Type', 'application/json')
      .send('{"invalid":');

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
    assert.ok(response.body.message);
  });

  it('Should not expose the Express X-Powered-By header', async () => {
    const response = await request(app).get('/');

    assert.equal(response.headers['x-powered-by'], undefined);
  });
});
