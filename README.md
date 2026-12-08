# Full-Stack To-Do List App

A full-stack To-Do list web application with an Express 5 REST API backend, persistent JSON file storage, and a Bootstrap 5 frontend.

## Features
- Create, read, update, toggle completion, and delete tasks via `/api/todos`
- Zero-config local JSON persistence (`backend/data/todos.json`)
- Automated API CRUD tests using Node's built-in `node:test` runner

## Run Locally
```bash
cd backend
npm install
npm test
npm start
```
Then open `http://localhost:3000`.
