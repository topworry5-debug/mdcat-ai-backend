import request from 'supertest';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// We must hoist the mock creation so it's available when vi.mock runs
vi.mock('@google/genai', () => {
  const mockGenerateContent = vi.fn();
  return {
    GoogleGenAI: class GoogleGenAI {
      constructor() {
        this.models = {
          generateContent: mockGenerateContent,
        };
      }
    },
    // Export the mock instance so we can verify it in tests
    mockGenerateContent,
  };
});

// Import the app AFTER setting up the mock
import app from './server.js';
import { mockGenerateContent } from '@google/genai';

describe('POST /api/ai-tutor', () => {
  beforeEach(() => {
    // Clear all mock history and implementations before each test
    vi.clearAllMocks();
  });

  it('should return 400 if message is missing', async () => {
    const res = await request(app)
      .post('/api/ai-tutor')
      .send({});

    expect(res.statusCode).toEqual(400);
    expect(res.body).toHaveProperty('error', 'Message is required.');
  });

  it('should return 400 if message is too long', async () => {
    const longMessage = 'a'.repeat(1001);
    const res = await request(app)
      .post('/api/ai-tutor')
      .send({ message: longMessage });

    expect(res.statusCode).toEqual(400);
    expect(res.body).toHaveProperty('error', 'Message is too long.');
  });

  it('should return 200 and a valid response for a valid message', async () => {
    mockGenerateContent.mockResolvedValueOnce({
      text: 'This is a mock AI response',
    });

    const res = await request(app)
      .post('/api/ai-tutor')
      .send({ message: 'Hello, AI!' });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('reply', 'This is a mock AI response');
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
    expect(mockGenerateContent).toHaveBeenCalledWith(expect.objectContaining({
      model: "gemini-2.5-flash",
      contents: "Hello, AI!",
    }));
  });

  it('should return 502 if AI response text is empty', async () => {
    mockGenerateContent.mockResolvedValueOnce({
      text: '', // Empty response
    });

    const res = await request(app)
      .post('/api/ai-tutor')
      .send({ message: 'Hello, AI!' });

    expect(res.statusCode).toEqual(502);
    expect(res.body).toHaveProperty('error', 'Empty response from AI.');
  });

  it('should return 500 if AI service throws an error', async () => {
    mockGenerateContent.mockRejectedValueOnce(new Error('AI service down'));

    const res = await request(app)
      .post('/api/ai-tutor')
      .send({ message: 'Hello, AI!' });

    expect(res.statusCode).toEqual(500);
    expect(res.body).toHaveProperty('error', 'AI Tutor is temporarily unavailable.');
  });
});

describe('GET /api/health', () => {
  it('should return 200 OK status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('status', 'ok');
  });
});