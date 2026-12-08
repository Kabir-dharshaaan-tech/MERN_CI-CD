import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../server.js';
import { clearTestDB, closeTestDB, connectTestDB } from './dbHelper.js';

describe('Tasks API (/api/todos)', () => {
  before(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  after(async () => {
    await closeTestDB();
  });

  it('GET /api/todos returns an empty list initially', async () => {
    const res = await request(app).get('/api/todos');

    assert.equal(res.status, 200);
    assert.deepEqual(res.body, []);
  });

  it('POST /api/todos creates a task with defaults and trimmed title', async () => {
    const res = await request(app)
      .post('/api/todos')
      .send({ title: '  Write backend tests  ' });

    assert.equal(res.status, 201);
    assert.ok(res.body._id);
    assert.equal(res.body.title, 'Write backend tests');
    assert.equal(res.body.description, '');
    assert.equal(res.body.completed, false);
    assert.equal(res.body.priority, 'medium');
    assert.equal(res.body.dueDate, null);
  });

  it('POST /api/todos stores description, priority, and dueDate', async () => {
    const res = await request(app).post('/api/todos').send({
      title: 'Deploy MERN app',
      description: 'Configure CI/CD workflow',
      priority: 'high',
      dueDate: '2026-12-20',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.priority, 'high');
    assert.equal(res.body.description, 'Configure CI/CD workflow');
    assert.ok(res.body.dueDate.startsWith('2026-12-20'));
  });

  it('POST /api/todos rejects missing or blank title with 400', async () => {
    const emptyRes = await request(app).post('/api/todos').send({});
    assert.equal(emptyRes.status, 400);
    assert.equal(emptyRes.body.message, 'Todo title is required');

    const blankRes = await request(app)
      .post('/api/todos')
      .send({ title: '   ' });
    assert.equal(blankRes.status, 400);
    assert.equal(blankRes.body.message, 'Todo title is required');
  });

  it('POST /api/todos rejects invalid priority with 400', async () => {
    const res = await request(app).post('/api/todos').send({
      title: 'Invalid priority task',
      priority: 'urgent',
    });

    assert.equal(res.status, 400);
    assert.match(res.body.message, /priority/i);
  });

  it('GET /api/todos supports status, priority, and search filters', async () => {
    const first = await request(app).post('/api/todos').send({
      title: 'Buy groceries',
      description: 'Milk and eggs',
      priority: 'low',
    });
    await request(app).post('/api/todos').send({
      title: 'Fix CI pipeline',
      description: 'Add GitHub Actions',
      priority: 'high',
    });
    await request(app)
      .put(`/api/todos/${first.body._id}`)
      .send({ completed: true });

    const completedRes = await request(app).get('/api/todos?status=completed');
    assert.equal(completedRes.status, 200);
    assert.equal(completedRes.body.length, 1);
    assert.equal(completedRes.body[0].title, 'Buy groceries');

    const activeHighRes = await request(app).get(
      '/api/todos?status=active&priority=high'
    );
    assert.equal(activeHighRes.status, 200);
    assert.equal(activeHighRes.body.length, 1);
    assert.equal(activeHighRes.body[0].title, 'Fix CI pipeline');

    const searchRes = await request(app).get('/api/todos?search=github');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.length, 1);
    assert.equal(searchRes.body[0].title, 'Fix CI pipeline');
  });

  it('GET /api/todos/:id returns a task and handles invalid or missing IDs', async () => {
    const created = await request(app)
      .post('/api/todos')
      .send({ title: 'Single task' });

    const foundRes = await request(app).get(`/api/todos/${created.body._id}`);
    assert.equal(foundRes.status, 200);
    assert.equal(foundRes.body.title, 'Single task');

    const invalidRes = await request(app).get('/api/todos/not-an-id');
    assert.equal(invalidRes.status, 400);
    assert.equal(invalidRes.body.message, 'Invalid todo ID');

    const missingId = new mongoose.Types.ObjectId().toString();
    const missingRes = await request(app).get(`/api/todos/${missingId}`);
    assert.equal(missingRes.status, 404);
    assert.equal(missingRes.body.message, 'Todo not found');
  });

  it('PUT /api/todos/:id updates task fields and validates input', async () => {
    const created = await request(app)
      .post('/api/todos')
      .send({ title: 'Initial task', priority: 'low' });

    const updatedRes = await request(app)
      .put(`/api/todos/${created.body._id}`)
      .send({
        title: 'Updated task',
        description: 'Added details',
        completed: true,
        priority: 'high',
      });

    assert.equal(updatedRes.status, 200);
    assert.equal(updatedRes.body.title, 'Updated task');
    assert.equal(updatedRes.body.description, 'Added details');
    assert.equal(updatedRes.body.completed, true);
    assert.equal(updatedRes.body.priority, 'high');

    const emptyTitleRes = await request(app)
      .put(`/api/todos/${created.body._id}`)
      .send({ title: '   ' });
    assert.equal(emptyTitleRes.status, 400);
    assert.equal(emptyTitleRes.body.message, 'Todo title cannot be empty');
  });

  it('DELETE /api/todos/:id deletes a task and returns 404 on repeat', async () => {
    const created = await request(app)
      .post('/api/todos')
      .send({ title: 'Task to delete' });

    const delRes = await request(app).delete(`/api/todos/${created.body._id}`);
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.message, 'Todo deleted');
    assert.equal(delRes.body.id, created.body._id);

    const repeatRes = await request(app).delete(
      `/api/todos/${created.body._id}`
    );
    assert.equal(repeatRes.status, 404);
  });

  it('DELETE /api/todos/completed deletes only completed tasks', async () => {
    const doneTask = await request(app)
      .post('/api/todos')
      .send({ title: 'Completed task' });
    await request(app).post('/api/todos').send({ title: 'Active task' });
    await request(app)
      .put(`/api/todos/${doneTask.body._id}`)
      .send({ completed: true });

    const clearRes = await request(app).delete('/api/todos/completed');
    assert.equal(clearRes.status, 200);
    assert.equal(clearRes.body.deletedCount, 1);

    const remainingRes = await request(app).get('/api/todos');
    assert.equal(remainingRes.status, 200);
    assert.equal(remainingRes.body.length, 1);
    assert.equal(remainingRes.body[0].title, 'Active task');
  });
});

