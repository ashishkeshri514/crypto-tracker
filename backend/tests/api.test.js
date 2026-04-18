const request = require('supertest');
const app = require('../server');

describe('API Health Check', () => {
  test('GET /api/health should return 200', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);
    
    expect(response.body).toHaveProperty('status', 'OK');
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('uptime');
  });
});

describe('Crypto API Routes', () => {
  test('GET /api/crypto/coins should return coins list', async () => {
    const response = await request(app)
      .get('/api/crypto/coins')
      .expect(200);
    
    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(Array.isArray(response.body.data)).toBe(true);
  }, 15000); // 15 second timeout for API calls

  test('GET /api/crypto/search should require query parameter', async () => {
    const response = await request(app)
      .get('/api/crypto/search')
      .expect(400);
    
    expect(response.body).toHaveProperty('success', false);
    expect(response.body.error).toHaveProperty('code', 'INVALID_SEARCH_QUERY');
  });

  test('GET /api/crypto/search with valid query should return results', async () => {
    const response = await request(app)
      .get('/api/crypto/search?q=bitcoin')
      .expect(200);
    
    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(Array.isArray(response.body.data)).toBe(true);
  }, 10000);
});

describe('Watchlist API Routes', () => {
  test('GET /api/watchlist should return watchlist', async () => {
    const response = await request(app)
      .get('/api/watchlist')
      .expect(200);
    
    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  test('POST /api/watchlist should require all fields', async () => {
    const response = await request(app)
      .post('/api/watchlist')
      .send({})
      .expect(400);
    
    expect(response.body).toHaveProperty('success', false);
    expect(response.body.error).toHaveProperty('code', 'MISSING_REQUIRED_FIELDS');
  });

  test('POST /api/watchlist should add coin to watchlist', async () => {
    const coinData = {
      coin_id: 'test-coin',
      coin_name: 'Test Coin',
      coin_symbol: 'TEST'
    };

    const response = await request(app)
      .post('/api/watchlist')
      .send(coinData)
      .expect(201);
    
    expect(response.body).toHaveProperty('success', true);
    expect(response.body.data).toHaveProperty('coin_id', 'test-coin');
  });

  test('DELETE /api/watchlist/:coinId should remove coin from watchlist', async () => {
    const response = await request(app)
      .delete('/api/watchlist/test-coin')
      .expect(200);
    
    expect(response.body).toHaveProperty('success', true);
  });
});

describe('Error Handling', () => {
  test('404 for non-existent routes', async () => {
    const response = await request(app)
      .get('/api/non-existent-route')
      .expect(404);
    
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('status', 404);
  });
});
