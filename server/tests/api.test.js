const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Service = require('../src/models/Service');

let db, auth, service;
const user = { name: 'Test', email: 't@example.com', password: 'password123' };

beforeAll(async () => {
  process.env.JWT_SECRET = 'test';
  db = await MongoMemoryServer.create();
  await mongoose.connect(db.getUri());
  const res = await request(app).post('/api/auth/register').send(user);
  auth = { Authorization: `Bearer ${res.body.token}` };
  service = await Service.create({ name: 'Payments' });
}, 120000);

afterAll(async () => { await mongoose.disconnect(); await db.stop(); });

test('wrong password gives 401', async () => {
  await request(app).post('/api/auth/login').send({ email: user.email, password: 'nope' }).expect(401);
});
test('member cannot delete a service', async () => {
  await request(app).delete(`/api/services/${service.id}`).set(auth).expect(403);
});
test('cannot jump from open to resolved', async () => {
  const res = await request(app).post('/api/incidents').set(auth).send({ title: 'API down', service: service.id, severity: 'high' }).expect(201);
  await request(app).patch(`/api/incidents/${res.body._id}/status`).set(auth).send({ status: 'resolved', note: 'x' }).expect(409);
});
test('bad ID gives 400', async () => {
  await request(app).get('/api/incidents/abc').set(auth).expect(400);
});

test('duplicate service name gives 409', async () => {
  await User.updateOne({ email: user.email }, { role: 'admin' }); // the token still works, since the role is read from the database
  await Service.init(); // make sure the unique index exists
  await request(app).post('/api/services').set(auth).send({ name: 'Payments' }).expect(409);
});

test('invalid severity gives 400', async () => {
  await request(app).post('/api/incidents').set(auth)
    .send({ title: 'Disk full', service: service.id, severity: 'urgent' }).expect(400);
});

test('unknown service gives 400', async () => {
  await request(app).post('/api/incidents').set(auth)
    .send({ title: 'Disk full', service: '507f1f77bcf86cd799439011', severity: 'low' }).expect(400);
});

test('requests without a token give 401', async () => {
  await request(app).get('/api/incidents').expect(401);
});