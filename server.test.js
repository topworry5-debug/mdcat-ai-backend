import request from 'supertest';
import { jest } from '@jest/globals';

const mockGenerateContent = jest.fn();

jest.unstable_mockModule('@google/genai', () => {
  return {
    GoogleGenAI: jest.fn().mockImplementation(() => {
      return {
        models: {
          generateContent: mockGenerateContent
        }
      };
    })
  };
});

describe('AI Tutor API', () => {
  let app;

  beforeAll(async () => {
    process.env.GEMINI_API_KEY = 'test-key';
    const serverModule = await import('./server.js');
    app = serverModule.default;
  });

  beforeEach(() => {
    mockGenerateContent.mockReset();
  });

  it('should return a 500 error when the AI Tutor API fails', async () => {
    mockGenerateContent.mockRejectedValue(new Error('Simulated API Failure'));

    const response = await request(app)
      .post('/api/ai-tutor')
      .send({ message: 'Hello' });

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: 'AI Tutor is temporarily unavailable.' });
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
  });

  it('should return a 200 response when the AI Tutor API succeeds', async () => {
    mockGenerateContent.mockResolvedValue({ text: 'Simulated AI response' });

    const response = await request(app)
      .post('/api/ai-tutor')
      .send({ message: 'Hello' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ reply: 'Simulated AI response' });
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
  });

  it('should return a 400 response for empty messages', async () => {
    const response = await request(app)
      .post('/api/ai-tutor')
      .send({ message: '   ' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'Message is required.' });
    expect(mockGenerateContent).not.toHaveBeenCalled();
  });

  it('should return a 400 response for messages exceeding 1000 characters', async () => {
    const longMessage = 'a'.repeat(1001);
    const response = await request(app)
      .post('/api/ai-tutor')
      .send({ message: longMessage });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'Message is too long.' });
    expect(mockGenerateContent).not.toHaveBeenCalled();
  });

  it('should return a 502 response for empty AI text response', async () => {
    mockGenerateContent.mockResolvedValue({ text: '' });

    const response = await request(app)
      .post('/api/ai-tutor')
      .send({ message: 'Hello' });

    expect(response.status).toBe(502);
    expect(response.body).toEqual({ error: 'Empty response from AI.' });
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
  });
});
