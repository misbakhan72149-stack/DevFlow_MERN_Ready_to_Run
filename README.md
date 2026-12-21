# DevFlow – MERN Stack Project Management Application

DevFlow is a full-stack project management application built using the MERN stack. It helps users manage projects, organize tasks, assign team members, track progress, and communicate through comments.

## Features

- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Create, update and delete projects.
- Create, update and delete tasks.
- Assign tasks to project members.
- Team-based project collaboration with Owner, Admin and Member roles.
- Add and remove project members by registered email.
- Role-based access control for projects, tasks and comments.
- Set task priorities and due dates.
- Update task statuses.
- Filter tasks by status.
- Dashboard with project and task statistics.
- Add comments to tasks.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- Axios
- CSS

### Backend
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcrypt

### Database
- MongoDB
- Mongoose

### Development Tools
- Visual Studio Code
- Git and GitHub
- Code0 AI Coding Assistant

## Application Architecture

DevFlow follows a client-server architecture using the MERN stack.

1. **React Frontend:** Provides the user interface and handles user interactions.
2. **Axios:** Sends HTTP requests from the frontend to the backend.
3. **Express.js Backend:** Handles API requests and application logic.
4. **JWT Middleware:** Handles authentication.
5. **Mongoose:** Connects the backend with MongoDB.
6. **MongoDB:** Stores users, projects, tasks and comments.

### Architecture Flow

React Frontend → Axios → Express REST API → JWT Middleware → Mongoose → MongoDB

## Project Structure

```text
DevFlow/
├── client/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── server/
│   ├── src/
│   ├── package.json
│   └── .env.example
│
├── CODE0_GUIDE.md
├── INTERVIEW_GUIDE.md
├── README.md
└── .gitignore
```

## Requirements

- Node.js 18 or above
- MongoDB local installation or MongoDB Atlas account
- Visual Studio Code
- Git

## Installation and Setup

### Step 1: Clone Repository

```bash
git clone https://github.com/misbakhan72149-stack/DevFlow_MERN_Ready_to_Run.git
```

```bash
cd DevFlow_MERN_Ready_to_Run
```

### Step 2: Backend Setup

Open a terminal:

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and configure your MongoDB connection string and JWT secret using the variable names provided in the example file.

Start backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

Health check:

`http://localhost:5000/api/health`

Run backend authorization unit tests (from the `server` directory):\n\n```bash\nnpm test\n```\n\n### Step 3: Frontend Setup

Open another terminal in the project folder:

```bash
cd client
npm install
```

Copy `.env.example` to `.env` and configure the frontend environment variables.

Start frontend:

```bash
npm run dev
```

Open:

`http://localhost:5173`

## How to Use

1. Register a new account.
2. Log in to the application.
3. Create a new project.
4. Add tasks to your project.
5. Assign tasks to users.
6. Set priorities and due dates.
7. Update task statuses.
8. Add comments and track progress.

## Screenshots and Demonstration

### Login Page
![Login Page](Screenshot%202026-12-21%20143136.png)

### Registration Page
![Registration Page](Screenshot%202026-12-21%20143647.png)

### Dashboard
![Dashboard](Screenshot%202026-12-21%20144419.png)

### Project Management Page
![Projects](Screenshot%202026-12-21%20144745.png)

### Task Management Page
![Tasks](Screenshot%202026-12-21%20150301.png)

## AI Development Experience

Code0 AI Coding Assistant was used as a development support tool during the development of DevFlow.

AI assistance included:

1. **Frontend Development:** Assistance with React frontend code development.
2. **Backend Development:** Assistance with Node.js and Express backend code.
3. **API Implementation:** Assistance with implementing and connecting frontend and backend APIs.
4. **Debugging:** Assistance in identifying and resolving frontend and backend errors.
5. **Code Improvement:** Assistance in fixing coding errors and improving existing code.

AI-generated suggestions were reviewed and tested during development. The developer remains responsible for the final implementation and verification.

## Testing

The application was successfully run locally during development.

Main functionality includes:
- User authentication
- Project management
- Task management
- Task assignment
- Status updates
- Comments

## Current Team Permission Rules

| Action | Owner | Admin | Member |
|---|---|---|---|
| View project and tasks | Yes | Yes | Yes |
| Add or remove regular members | Yes | Yes | No |
| Change member roles | Yes | No | No |
| Create or delete tasks | Yes | Yes | No |
| Edit task details and assignments | Yes | Yes | No |
| Update task status | Yes | Yes | Yes |
| Add task comments | Yes | Yes | Yes |
| Delete project | Owner only | No | No |

Existing projects continue to recognize their original owner through the `Project.owner` field. No manual migration is required for existing project records. Newly created projects also receive an Owner membership record.

## Testing

Run the backend role authorization unit tests from the `server` directory with `npm test`. Also run the application locally and verify project creation, member management, task permissions and existing login flows before deployment.

## Security Notes

This project is an educational application. JWT tokens are stored in localStorage. Use a strong private JWT secret and HTTPS in production; review security and run full integration tests before deployment.

Do not upload `.env` files, passwords, database credentials or JWT secrets to GitHub.

## Developer

**Project Name:** DevFlow  
**Technology:** MERN Stack  
**AI Development Assistant:** Code0

## GitHub Repository

https://github.com/misbakhan72149-stack/DevFlow_MERN_Ready_to_Run

---

*Developed as a MERN Stack project with AI-assisted development support.*
