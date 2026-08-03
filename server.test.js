import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from './server.js';

test('AI Tutor endpoint tests', async (t) => {
  await t.test('POST /api/ai-tutor with empty message should return 400', async () => {
    const res = await request(app)
      .post('/api/ai-tutor')
      .send({ message: '   ' }) // sends an effectively empty string
      .expect('Content-Type', /json/)
      .expect(400);

    assert.deepEqual(res.body, { error: 'Message is required.' });
  });

  await t.test('POST /api/ai-tutor with message exceeding 1000 characters should return 400', async () => {
    const longMessage = 'a'.repeat(1001);
    const res = await request(app)
      .post('/api/ai-tutor')
      .send({ message: longMessage })
      .expect('Content-Type', /json/)
      .expect(400);

    assert.deepEqual(res.body, { error: 'Message is too long.' });
  });

  await t.test('POST /api/ai-tutor with completely missing message field should return 400', async () => {
    const res = await request(app)
      .post('/api/ai-tutor')
      .send({})
      .expect('Content-Type', /json/)
      .expect(400);

    assert.deepEqual(res.body, { error: 'Message is required.' });
  });
});
