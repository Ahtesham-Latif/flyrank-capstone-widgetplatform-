import assert from 'node:assert/strict';
import { it } from 'node:test';
import submissionController from '../src/controllers/submission.controller.js';
import submissionRepository from '../src/repositories/submission.repository.js';
import userRepository from '../src/repositories/user.repository.js';
import widgetRepository from '../src/repositories/widget.repository.js';

async function assertInvalidSubmission(body, expectedField) {
  const originalFindByApiKey = widgetRepository.findByApiKey;
  const originalFindById = userRepository.findById;
  const originalCreate = submissionRepository.create;
  let submissionSaved = false;

  widgetRepository.findByApiKey = async () => ({
    id: 'widget-id',
    user_id: 'owner-id',
    allowed_origins: '[]'
  });
  userRepository.findById = async () => ({ email: 'owner@example.com' });
  submissionRepository.create = async () => {
    submissionSaved = true;
    return { id: 'submission-id' };
  };

  const response = {
    statusCode: null,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  try {
    await submissionController.handleSubmission({
      params: { public_api_key: 'public-key' },
      headers: {},
      body
    }, response);

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.error, 'Validation failed');
    assert.ok(response.body.details[expectedField]);
    assert.equal(submissionSaved, false);
  } finally {
    widgetRepository.findByApiKey = originalFindByApiKey;
    userRepository.findById = originalFindById;
    submissionRepository.create = originalCreate;
  }
}

it('rejects a submission with a missing name', async () => {
  await assertInvalidSubmission({ email: 'lead@example.com' }, 'name');
});

it('rejects a submission with an invalid email', async () => {
  await assertInvalidSubmission({ name: 'Lead', email: 'invalid-email' }, 'email');
});
