# Task Manager

A full-stack task management application with real-time updates.

## Tech Stack

- **Frontend**: React 18 + Vite + TailwindCSS
- **Backend**: Node.js + Express + Socket.io
- **Database**: SQLite via sql.js (no native compilation required)
- **Auth**: JWT tokens

## Getting Started

### 1. Start the Backend

```bash
cd backend
npm install
npm start
# Server runs on http://localhost:3001
```

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:5173
```

### 3. Open in Browser

Navigate to [http://localhost:5173](http://localhost:5173)

## Features

- **User auth**: Register and login with JWT session persistence
- **Task CRUD**: Create, edit, delete tasks
- **Filtering**: Filter by status, priority, and free-text search
- **Quick status cycling**: Click a task's status badge to cycle through todo → in-progress → done
- **Real-time sync**: Socket.io broadcasts task changes to all connected clients
- **Responsive**: Mobile-first, works on all screen sizes
- **Overdue detection**: Tasks past their due date show a red indicator

## Project Structure

```
task-manager/
  backend/
    server.js          # Express + Socket.io entry point
    db.js              # sql.js database with persistence
    routes/
      auth.js          # Register, login, /me
      tasks.js         # Full CRUD with filters
    middleware/
      auth.js          # JWT verification
  frontend/
    src/
      components/      # Login, Register, Dashboard, TaskCard, TaskModal, Navbar
      context/         # AuthContext, TaskContext
      services/        # axios instance, socket.io client
```

## API Endpoints

### Auth
- `POST /api/auth/register` – Create account
- `POST /api/auth/login` – Login, returns JWT
- `GET /api/auth/me` – Get current user (protected)

### Tasks (all protected)
- `GET /api/tasks` – List tasks (supports `?status=`, `?priority=`, `?search=`)
- `POST /api/tasks` – Create task
- `PUT /api/tasks/:id` – Update task
- `DELETE /api/tasks/:id` – Delete task
- `PATCH /api/tasks/:id/status` – Quick status update

## Socket Events

- `task:created` – Emitted when a task is created
- `task:updated` – Emitted when a task is updated or status changes
- `task:deleted` – Emitted when a task is deleted
