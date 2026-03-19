const request = require('supertest');
const app = require('../app');

describe('Express app health checks', () => {
  it('returns status for /health', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.objectContaining({
        status: 'OK',
        uptime: expect.any(Number)
      })
    );
  });

  it('returns status for /api/v1/health', async () => {
    const response = await request(app).get('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.objectContaining({
        status: 'OK',
        timestamp: expect.any(String)
      })
    );
  });
});
