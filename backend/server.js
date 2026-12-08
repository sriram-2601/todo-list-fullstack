const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = process.env.TODOS_FILE || path.join(DATA_DIR, 'todos.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

function loadTodos() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTodos(todos) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), 'utf-8');
}

app.get('/api/todos', (_req, res) => {
  res.json(loadTodos());
});

app.post('/api/todos', (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) {
    return res.status(400).json({ error: 'Todo text is required' });
  }
  const todos = loadTodos();
  const nextId = todos.reduce((max, t) => Math.max(max, Number(t.id) || 0), 0) + 1;
  const todo = { id: nextId, text, completed: false, createdAt: new Date().toISOString() };
  todos.push(todo);
  saveTodos(todos);
  res.status(201).json(todo);
});

app.put('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const todos = loadTodos();
  const todo = todos.find((t) => t.id === id);
  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }
  if (typeof req.body?.text === 'string') {
    const trimmed = req.body.text.trim();
    if (!trimmed) {
      return res.status(400).json({ error: 'Todo text cannot be empty' });
    }
    todo.text = trimmed;
  }
  if (typeof req.body?.completed === 'boolean') {
    todo.completed = req.body.completed;
  }
  saveTodos(todos);
  res.json(todo);
});

app.delete('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const todos = loadTodos();
  const idx = todos.findIndex((t) => t.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Todo not found' });
  }
  const [removed] = todos.splice(idx, 1);
  saveTodos(todos);
  res.json(removed);
});

// Backward-compatible alias
app.post('/add-item', (req, res) => {
  req.url = '/api/todos';
  app.handle(req, res);
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
