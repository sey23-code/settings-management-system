import request from 'supertest';
import { app } from '../server';
import { pool } from '../database';

//Mocks database
jest.mock('../database', () => ({
  pool: {
    query: jest.fn(),
    end: jest.fn(),
  },
}));

describe('Settings API Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  //Test for creating a setting
  test('POST /settings', async () => {
    (pool.query as jest.Mock).mockResolvedValueOnce({
      rows: [{ id: '123', json_data: { name: 'Sey', value: 147 } }],
    });
    const response = await request(app)
      .post('/settings')
      .send({ name: 'Sey', value: 147 });
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
  });

  //Test for retrieving all settings
  test('GET /settings', async () => {
    (pool.query as jest.Mock).mockResolvedValueOnce({
      rows: [],
    });
    const response = await request(app).get('/settings');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('settings');
  });

  //Test for object not found
  test('GET /settings/:id returns 404 when not found', async () => {
    (pool.query as jest.Mock).mockResolvedValueOnce({
      rows: [],
    });
    const response = await request(app).get('/settings/invalid-id');
    expect(response.status).toBe(404);
  });
});
