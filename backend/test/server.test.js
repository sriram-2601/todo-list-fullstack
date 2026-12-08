const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmpFile = path.join(os.tmpdir(), `todos-test-${Date.now()}.json`);
process.env.TODOS_FILE = tmpFile;

const app = require('../server');

test('Todo CRUD lifecycle works end-to-end', async () => {
  const server = app.listen(0);
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    let res = await fetch(`${base}/api/todos`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), []);

    res = await fetch(`${base}/api/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Ship portfolio' }),
    });
    assert.equal(res.status, 201);
    const created = await res.json();
    assert.equal(created.text, 'Ship portfolio');
    assert.equal(created.completed, false);

    res = await fetch(`${base}/api/todos/${created.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Shipped portfolio', completed: true }),
    });
    assert.equal(res.status, 200);
    const updated = await res.json();
    assert.equal(updated.text, 'Shipped portfolio');
    assert.equal(updated.completed, true);

    res = await fetch(`${base}/api/todos/${created.id}`, { method: 'DELETE' });
    assert.equal(res.status, 200);

    res = await fetch(`${base}/api/todos`);
    assert.deepEqual(await res.json(), []);
  } finally {
    server.close();
    fs.rmSync(tmpFile, { force: true });
  }
});
