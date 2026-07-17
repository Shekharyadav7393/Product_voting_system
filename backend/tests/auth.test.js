const request = require('supertest');
const mongoose = require('mongoose');
const { app, server } = require('../server');
const User = require('../models/user');

beforeAll(async () => {
  // Wait until connection is open (if not already connected)
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.DB_URL || 'mongodb://localhost:27017/product_voting_test');
  }
});

afterAll(async () => {
  // Clean up database and close connections
  await User.deleteMany({ email: /test.*@test\.com/ });
  await mongoose.connection.close();
  await server.close();
});

describe('Authentication API Endpoints', () => {
  let userToken;

  test('POST /api/users/register - should register a new user with role "user" even if role escalation is attempted', async () => {
    const res = await request(app)
      .post('/api/users/register')
      .send({
        name: 'Test User',
        email: 'testuser@test.com',
        password: 'password123',
        role: 'admin' // Attempted role escalation
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.role).toEqual('user'); // Should be overridden to 'user'
  });

  test('POST /api/users/login - should login the registered user', async () => {
    const res = await request(app)
      .post('/api/users/login')
      .send({
        email: 'testuser@test.com',
        password: 'password123'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
    userToken = res.body.token;
  });

  test('GET /api/users/profile - should fetch user profile with auth token', async () => {
    const res = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.email).toEqual('testuser@test.com');
    expect(res.body.role).toEqual('user');
  });

  test('GET /api/users/profile - should reject unauthenticated requests', async () => {
    const res = await request(app)
      .get('/api/users/profile');

    expect(res.statusCode).toEqual(401);
  });
});
