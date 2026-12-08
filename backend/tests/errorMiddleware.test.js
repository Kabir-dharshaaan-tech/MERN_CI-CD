import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { errorHandler, notFound } from '../middleware/errorMiddleware.js';

function createMockRes(initialStatus = 200) {
  return {
    statusCode: initialStatus,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('errorMiddleware', () => {
  it('notFound sets status 404 and passes Error to next', () => {
    const req = { originalUrl: '/api/missing' };
    const res = createMockRes();
    let capturedError;

    notFound(req, res, (err) => {
      capturedError = err;
    });

    assert.equal(res.statusCode, 404);
    assert.ok(capturedError instanceof Error);
    assert.equal(capturedError.message, 'Not Found - /api/missing');
  });

  it('errorHandler converts CastError to 400 Invalid resource ID', () => {
    const err = new Error('Cast failed');
    err.name = 'CastError';
    const res = createMockRes(200);

    errorHandler(err, {}, res, () => {});

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, 'Invalid resource ID');
  });

  it('errorHandler converts ValidationError to 400 with joined messages', () => {
    const err = {
      name: 'ValidationError',
      message: 'Validation failed',
      errors: {
        title: { message: 'Title is required' },
        priority: { message: 'Invalid priority' },
      },
    };
    const res = createMockRes(200);

    errorHandler(err, {}, res, () => {});

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, 'Title is required, Invalid priority');
  });

  it('errorHandler hides stack in production and defaults status 200 to 500', () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      const err = new Error('Unexpected failure');
      const res = createMockRes(200);

      errorHandler(err, {}, res, () => {});

      assert.equal(res.statusCode, 500);
      assert.equal(res.body.message, 'Unexpected failure');
      assert.equal(res.body.stack, undefined);
    } finally {
      process.env.NODE_ENV = prevEnv;
    }
  });
});

