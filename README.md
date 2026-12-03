# MERN Todo App (TaskFlow)

A full-stack Todo List application built with **MongoDB, Express, React, Node.js (MERN)** and styled with **Tailwind CSS**.

## Project Structure

```text
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── todoController.js
│   ├── models/
│   │   └── Todo.js
│   ├── routes/
│   │   └── todoRoutes.js
│   ├── middleware/
│   │   └── errorMiddleware.js
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── TodoForm.jsx
│   │   │   ├── TodoItem.jsx
│   │   │   └── TodoList.jsx
│   │   ├── context/
│   │   │   └── TodoContext.jsx
│   │   ├── hooks/
│   │   │   └── useTodos.js
│   │   ├── pages/
│   │   │   └── Home.jsx
│   │   ├── services/
│   │   │   └── todoService.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Features

- Create, read, update, toggle completion, and delete tasks
- Task priority levels (`low`, `medium`, `high`), optional notes, and due dates
- Filter by status (`All`, `Active`, `Completed`), priority, and live search
- Bulk clear completed tasks & live completion progress bar
- Express REST API with Mongoose validation and centralized error handling

## Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB (local instance or MongoDB Atlas URI)

### 1. Backend Setup

```bash
cd backend
npm install
# Configure MONGO_URI and PORT in backend/.env if needed
npm run dev
```

The backend runs on `http://localhost:5000` by default.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` by default.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/todos` | Get all todos (`?status=`, `?priority=`, `?search=`) |
| `GET` | `/api/todos/:id` | Get a single todo |
| `POST` | `/api/todos` | Create a new todo |
| `PUT` | `/api/todos/:id` | Update a todo |
| `DELETE` | `/api/todos/completed` | Delete all completed todos |
| `DELETE` | `/api/todos/:id` | Delete a todo |
