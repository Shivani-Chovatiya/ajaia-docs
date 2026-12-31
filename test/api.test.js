import test from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../server/app.js';

test('sharing controls access and content is sanitized', async t => {
  const db = await MongoMemoryServer.create();
  await mongoose.connect(db.getUri());
  const server = app.listen(0);
  t.after(async () => { server.close(); await mongoose.disconnect(); await db.stop(); });
  const call = (user, url, method = 'GET', body) => fetch(`http://127.0.0.1:${server.address().port}/api${url}`, {
    method, headers: { 'x-user': user, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });

  const { _id } = await (await call('alice', '/docs', 'POST')).json();
  assert.equal((await call('bob', `/docs/${_id}`)).status, 404);
  await call('alice', `/docs/${_id}`, 'PUT', { title: 'Plan', content: '<p>Hi</p><script>x()</script>' });
  await call('alice', `/docs/${_id}/share`, 'POST', { user: 'bob' });
  assert.equal((await (await call('bob', `/docs/${_id}`)).json()).content, '<p>Hi</p>');
  assert.equal((await call('bob', `/docs/${_id}/share`, 'POST', { user: 'carol' })).status, 403);
});
