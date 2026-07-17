const request = require('supertest');
const mongoose = require('mongoose');
const { app, server } = require('../server');
const User = require('../models/user');
const Product = require('../models/product');
const Category = require('../models/category');
const Subcategory = require('../models/subcategory');
const Vote = require('../models/vote');

let userToken;
let companyToken;
let adminToken;
let testProduct;
let testCategory;
let testSubcategory;

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.DB_URL || 'mongodb://localhost:27017/product_voting_test');
  }

  // Clear collections
  await User.deleteMany({ email: /test.*@test\.com/ });
  await Category.deleteMany({ title: /Test Category/ });
  await Subcategory.deleteMany({ title: /Test Subcategory/ });
  await Product.deleteMany({ name: /Test Product/ });
  await Vote.deleteMany({});

  // Seed test users
  const adminUser = await User.create({
    name: 'Test Admin',
    email: 'testadmin@test.com',
    password: 'password123',
    role: 'admin'
  });
  
  const companyUser = await User.create({
    name: 'Test Company',
    email: 'testcompany@test.com',
    password: 'password123',
    role: 'company',
    companyName: 'Test Company Corp'
  });

  const normalUser = await User.create({
    name: 'Test User',
    email: 'testuser2@test.com',
    password: 'password123',
    role: 'user'
  });

  // Get login tokens
  const login = async (email) => {
    const res = await request(app).post('/api/users/login').send({ email, password: 'password123' });
    return res.body.token;
  };

  adminToken = await login('testadmin@test.com');
  companyToken = await login('testcompany@test.com');
  userToken = await login('testuser2@test.com');

  // Seed category, subcategory, and product
  testCategory = await Category.create({ title: 'Test Category', description: 'Description' });
  testSubcategory = await Subcategory.create({ title: 'Test Subcategory', description: 'Description', categoryId: testCategory._id });
  
  testProduct = await Product.create({
    name: 'Test Product X',
    description: 'Description of test product',
    category: testCategory._id,
    subcategory: testSubcategory._id,
    company: companyUser._id,
    targetMarket: 'General',
    launchDate: new Date(),
    status: 'voting',
    upvotes: 0,
    downvotes: 0,
    totalVotes: 0
  });
});

afterAll(async () => {
  await User.deleteMany({ email: /test.*@test\.com/ });
  await Category.deleteMany({ title: /Test Category/ });
  await Subcategory.deleteMany({ title: /Test Subcategory/ });
  await Product.deleteMany({ name: /Test Product/ });
  await Vote.deleteMany({});
  
  await mongoose.connection.close();
  await server.close();
});

describe('Voting API and Race Condition Resiliency', () => {
  test('POST /api/votes - should record an upvote and update product count atomically', async () => {
    const res = await request(app)
      .post('/api/votes')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        productId: testProduct._id.toString(),
        voteType: 'upvote',
        rating: 5,
        comment: 'Great product!'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.vote.voteType).toEqual('upvote');
    expect(res.body.vote.rating).toEqual(5);

    // Verify product was updated atomically
    const product = await Product.findById(testProduct._id);
    expect(product.upvotes).toEqual(1);
    expect(product.totalVotes).toEqual(1);
    expect(product.averageRating).toEqual(5);
  });

  test('POST /api/votes - should change vote from upvote to downvote atomically', async () => {
    const res = await request(app)
      .post('/api/votes')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        productId: testProduct._id.toString(),
        voteType: 'downvote',
        rating: 3,
        comment: 'Changed my mind'
      });

    expect(res.statusCode).toEqual(200);

    const product = await Product.findById(testProduct._id);
    expect(product.upvotes).toEqual(0);
    expect(product.downvotes).toEqual(1);
    expect(product.totalVotes).toEqual(1);
    expect(product.averageRating).toEqual(3);
  });

  test('DELETE /api/votes/:productId - should remove the vote and reset product count', async () => {
    const res = await request(app)
      .delete(`/api/votes/${testProduct._id.toString()}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toEqual(200);

    const product = await Product.findById(testProduct._id);
    expect(product.upvotes).toEqual(0);
    expect(product.downvotes).toEqual(0);
    expect(product.totalVotes).toEqual(0);
    expect(product.averageRating).toEqual(0);
  });
});
