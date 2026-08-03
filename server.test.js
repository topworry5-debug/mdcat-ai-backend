import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from './server.js';
import { GoogleGenAI } from '@google/genai';

vi.mock('@google/genai', () => {
  const mockGenerateContent = vi.fn();
  class MockGoogleGenAI {
    constructor() {
      this.models = {
        generateContent: mockGenerateContent,
      };
    }
  }
  return {
    GoogleGenAI: MockGoogleGenAI,
  };
});

describe('MDCAT Quaiz AI Tutor Backend', () => {
  let aiMock;

  beforeEach(() => {
    vi.clearAllMocks();
    // To get a reference to the mocked method for our tests:
    const aiInstance = new GoogleGenAI();
    aiMock = aiInstance.models.generateContent;
  });

  describe('GET /api/health', () => {
    it('should return { status: "ok" } and a 200 status code', async () => {
      const response = await request(app).get('/api/health');
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ status: 'ok' });
    });
  });

  describe('POST /api/ai-tutor', () => {
    it('should return a 400 error when message is not provided', async () => {
      const response = await request(app)
        .post('/api/ai-tutor')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Message is required.' });
    });

    it('should return a 400 error when message is too long', async () => {
      const longMessage = 'a'.repeat(1001);
      const response = await request(app)
        .post('/api/ai-tutor')
        .send({ message: longMessage });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Message is too long.' });
    });

    it('should return a 200 status with successful AI response', async () => {
      aiMock.mockResolvedValueOnce({ text: 'This is a mocked AI response.' });

      const response = await request(app)
        .post('/api/ai-tutor')
        .send({ message: 'What is a cell?' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ reply: 'This is a mocked AI response.' });
      expect(aiMock).toHaveBeenCalledTimes(1);
    });

    it('should return a 502 error when AI returns an empty response', async () => {
      aiMock.mockResolvedValueOnce({ text: '' }); // Or just {}

      const response = await request(app)
        .post('/api/ai-tutor')
        .send({ message: 'What is a cell?' });

      expect(response.status).toBe(502);
      expect(response.body).toEqual({ error: 'Empty response from AI.' });
    });

    it('should return a 500 error when AI generation throws an error', async () => {
      aiMock.mockRejectedValueOnce(new Error('AI Service Down'));

      const response = await request(app)
        .post('/api/ai-tutor')
        .send({ message: 'What is a cell?' });

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'AI Tutor is temporarily unavailable.' });
    });
  });
});
