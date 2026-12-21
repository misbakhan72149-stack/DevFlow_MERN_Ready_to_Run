# DevFlow – MERN Stack Project Management Application

DevFlow is a full-stack project management application built using the MERN stack. It helps users manage projects, organize tasks, assign team members and track progress.

## Features

- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Create, update and delete projects.
- Create, update and delete tasks.
- Assign tasks to users.
- Set task priorities and due dates.
- Update task statuses.
- Filter tasks by status.
- Dashboard with project and task statistics.
- Add comments to tasks.

## Technologies Used

- **Frontend:** React.js, Vite, JavaScript, Axios, CSS
- **Backend:** Node.js, Express.js, REST APIs, JWT, bcrypt
- **Database:** MongoDB, Mongoose
- **Tools:** Visual Studio Code, Git, GitHub, Code0

## Application Architecture

React Frontend → Axios → Express REST API → JWT Middleware → Mongoose → MongoDB

## Project Structure

```text
DevFlow/
├── client/
├── server/
├── README.md
└── .gitignore
```

## Requirements

- Node.js 18 or above
- MongoDB (local or Atlas)
- Git

## Installation and Running

```bash
git clone https://github.com/misbakhan72149-stack/DevFlow_MERN_Ready_to_Run.git
cd DevFlow_MERN_Ready_to_Run
```

**Backend** (copy `.env.example` to `.env` and add your values first):

```bash
cd server
npm install
npm run dev
```

**Frontend** (in a second terminal, after setting up its `.env`):

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`

## Screenshots

### Login
![Login](Screenshot%202026-12-21%20143136.png)

### Register
![Register](Screenshot%202026-12-21%20143647.png)

### Dashboard
![Dashboard](Screenshot%202026-12-21%20144419.png)

### Projects
![Projects](Screenshot%202026-12-21%20144745.png)

### Tasks
![Tasks](Screenshot%202026-12-21%20150301.png)

## AI Development Experience

Code0 was used as a development support tool. Suggestions were reviewed and tested before use.

1. **Frontend:** Help with React code.
2. **Backend:** Help with Node.js and Express code.
3. **API integration:** Help connecting frontend and backend.
4. **Debugging:** Help identifying and fixing errors.

## Future Improvements

- Role-based access control
- Automated testing
- Cloud deployment

## Security Notes

Authorization is simplified and JWT tokens are stored in localStorage. Never commit `.env` files.
