import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from './server.js';

const { generateContentMock } = vi.hoisted(() => {
  return { generateContentMock: vi.fn() };
});

// Mock the GoogleGenAI module
vi.mock('@google/genai', () => {
  return {
    GoogleGenAI: class {
      constructor() {
        this.models = {
          generateContent: generateContentMock,
        };
      }
    },
  };
});

describe('AI Tutor Backend API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/ai-tutor', () => {
    it('should return 502 with specific error when AI response text is empty', async () => {
      // Mock the AI response to return an empty text property
      generateContentMock.mockResolvedValueOnce({ text: '' });

      const response = await request(app)
        .post('/api/ai-tutor')
        .send({ message: 'What is mitochondria?' });

      expect(response.status).toBe(502);
      expect(response.body).toEqual({ error: 'Empty response from AI.' });

      // Ensure the mock was called with the correct user message
      expect(generateContentMock).toHaveBeenCalledTimes(1);
      expect(generateContentMock.mock.calls[0][0].contents).toBe('What is mitochondria?');
    });

    it('should return 200 and the reply when AI response is successful', async () => {
      const mockReply = 'Mitochondria is the powerhouse of the cell.';
      generateContentMock.mockResolvedValueOnce({ text: mockReply });

      const response = await request(app)
        .post('/api/ai-tutor')
        .send({ message: 'What is mitochondria?' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ reply: mockReply });
    });

    it('should return 400 when message is missing', async () => {
      const response = await request(app)
        .post('/api/ai-tutor')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Message is required.' });
    });

    it('should return 400 when message is empty string', async () => {
      const response = await request(app)
        .post('/api/ai-tutor')
        .send({ message: '   ' });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Message is required.' });
    });

    it('should return 500 when AI throws an error', async () => {
      generateContentMock.mockRejectedValueOnce(new Error('API quota exceeded'));

      const response = await request(app)
        .post('/api/ai-tutor')
        .send({ message: 'Test error handling' });

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'AI Tutor is temporarily unavailable.' });
    });
  });

  describe('GET /api/health', () => {
    it('should return 200 status ok', async () => {
      const response = await request(app).get('/api/health');
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ status: 'ok' });
    });
  });
});
