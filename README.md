# DevFlow MERN starter
Requirements: Node.js 18+, MongoDB local or Atlas, VS Code.

## Backend
Terminal 1:
```bash
cd server
npm install
```
Copy `.env.example` to `.env`, set MongoDB URI and a long JWT secret, then:
```bash
npm run dev
```
Health check: http://localhost:5000/api/health

## Frontend
Terminal 2:
```bash
cd client
npm install
```
Copy `.env.example` to `.env`, then:
```bash
npm run dev
```
Open http://localhost:5173. Register, create a project, add tasks, assign users, update statuses and add comments.

Features: JWT authentication, bcrypt password hashing, project CRUD, task CRUD, assignment, priority, due dates, status filters, dashboard statistics and comments.

Educational starter only: authorization is simplified, JWT uses localStorage, and automated tests/role-based project permissions are not included. Do not commit `.env`.
