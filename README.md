# DevFlow – MERN Stack Project Management & QA Testing Platform

[![CI](https://github.com/misbakhan72149-stack/DevFlow_MERN_Ready_to_Run/actions/workflows/ci.yml/badge.svg)](https://github.com/misbakhan72149-stack/DevFlow_MERN_Ready_to_Run/actions/workflows/ci.yml)

DevFlow is a full-stack project management and quality assurance platform built with the MERN stack. It helps teams organize projects, manage tasks, collaborate through project memberships, track development progress, and perform software testing from one application.

DevFlow includes a project-submission and approval workflow: Developers can submit projects for Manager review, Managers can approve or reject submissions, and approved projects can be assigned to Developer and Tester accounts. Only approved projects are available for task work and testing. Manager-created projects are approved immediately. The Testing Center supports test-case management, a guided Pass/Fail/Blocked execution form, per-test latest results, execution history, and bug reporting and triage. Dashboards show role-specific project, development, and QA information.

## Features

### Authentication
- User registration and login.
- JWT-based authentication and protected API routes.
- Password hashing with bcrypt.

### Project approval and team assignment
- Developers submit new projects with a Pending Approval status.
- Managers see a centralized approval queue and can approve or reject submissions with an optional reason.
- Approved projects become available for team assignment and work.
- Managers can assign registered Developer and Tester accounts by email.
- Pending and rejected projects are kept out of active task and testing workflows.
- Manager-created projects are approved immediately.

### Project and task management
- Create and manage approved projects.
- Create, update, assign, and track tasks.
- Set task priorities and due dates.
- Update task status and add task comments.
- View dashboard project and task statistics.

### Team management and project roles

| Role | Main responsibilities |
|---|---|
| Manager (account role) | Review submitted projects, approve or reject them, and assign Developers and Testers to approved projects. |
| Admin (project role) | Manage team members and project tasks within the permissions enforced by the backend. |
| Developer | Submit projects for approval, work on approved project tasks, update progress, and participate in bug triage. |
| Tester | Work on assigned approved projects, create and maintain test cases, execute tests, and report defects. |
| Owner (legacy project role) | Retained for compatibility with older projects and owner-level permissions. |

The backend checks account role, project membership, approval status, and permissions before allowing protected project operations. Pending or rejected projects cannot be used for tasks or testing. Existing projects without an approval status are treated as approved for backward compatibility, and legacy owner and `Member` records remain supported.

### Testing Center
- Create and edit test cases with descriptions, preconditions, steps, expected results, and priority.
- Execute test cases using a guided form and record **Pass, Fail, or Blocked** outcomes, actual results, and notes.
- Show the latest result beside each test case and keep a history with the tester and execution time.
- Report bugs with reproduction details, severity, and optional related test cases.
- Track bug status: Open, In Progress, Fixed, Closed, or Reopened.
- View testing summary counts, including test cases, executions, failed runs, and open bugs.

**Testing permissions:** Owners, Admins, and Testers can create/edit and execute test cases. Owners and Admins can delete test cases. Project members can submit bug reports; Owners, Admins, and Developers can update bug status.

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, Axios, CSS |
| Backend | Node.js, Express.js, REST APIs |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Development | Visual Studio Code, Git, GitHub, MongoDB Compass |
| AI assistance | Code0 VS Code extension and ChatGPT |

## Application architecture

DevFlow uses a client-server architecture:

```text
Browser / User
     |
     v
React + Vite frontend
     |
     | Axios HTTP requests
     v
Express.js REST API
     |
     v
JWT authentication middleware
     |
     v
Project membership / role authorization
     |
     v
Mongoose models
     |
     v
MongoDB
```

The frontend presents the user interface and calls the API. Express handles requests and business logic. JWT middleware authenticates requests, project authorization checks the user's role, and Mongoose reads and writes application data in MongoDB.

## Project structure

```text
DevFlow_MERN_Ready_to_Run/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── CODE0_GUIDE.md
├── INTERVIEW_GUIDE.md
├── README.md
└── .gitignore
```

## Requirements

- Node.js 18 or later (Node.js 20 LTS is recommended).
- npm.
- MongoDB running locally, or a MongoDB Atlas connection string.
- Git.

## Installation and setup

### 1. Clone the repository

```bash
git clone https://github.com/misbakhan72149-stack/DevFlow_MERN_Ready_to_Run.git
cd DevFlow_MERN_Ready_to_Run
```

### 2. Configure and start the backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env` in the `server` directory. Configure the variables using your own values:

- `PORT` – backend port (example: `5000`).
- `MONGO_URI` – MongoDB connection string.
- `JWT_SECRET` – a long, private random secret.
- `CLIENT_URL` – frontend origin (example: `http://localhost:5173`).

Start the backend:

```bash
npm run dev
```

The API runs at `http://localhost:5000` when using the example port. Health endpoint: `http://localhost:5000/api/health`.

### 3. Configure and start the frontend

Open a **second terminal** at the repository root:

```bash
cd client
npm install
```

Copy `client/.env.example` to `client/.env`. Set `VITE_API_URL` to the backend API base URL, for example:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## Run tests and production build

Run backend unit tests from the `server` directory:

```bash
npm test
```

Build the frontend from the `client` directory:

```bash
npm run build
```

The backend test suite currently contains focused authorization middleware unit tests. The frontend build verifies that the Vite application compiles. These checks do not replace end-to-end or database integration tests; test the application workflows locally as well.

A GitHub Actions workflow runs the backend tests and frontend production build on pushes to `main` and on pull requests.

## How to use DevFlow

1. Register an account or log in.
2. Create a project.
3. Add registered users to the project and assign appropriate roles.
4. A Manager reviews the Developer's submission and approves or rejects it.
5. After approval, the Manager opens Manage team and assigns registered Developer and Tester accounts by email. The submitting Developer is already a project member.
6. Developers create and update tasks, assign work, and use task comments to collaborate.
7. Testers open the assigned project in the Testing Center, create test cases, and record Pass, Fail, or Blocked results.
8. Report bugs and let Developers/Managers triage them according to project permissions.

## Screenshots

### Login page

![DevFlow login page](./Screenshot%202026-12-21%20143136.png)

### Registration page

![DevFlow registration page](./Screenshot%202026-12-21%20150518.png)

### Task management page

![DevFlow task management page](./Screenshot%202026-12-21%20150301.png)

## AI development experience

AI tools were used as development assistants, not as substitutes for reviewing and understanding the code.

### Code0 – VS Code extension

Code0 was used during the team-based access work. Specific tasks included:

1. **Repository inspection:** Asked Code0 to inspect the existing MERN repository and explain the relevant frontend, backend, model, and route files before changes.
2. **Membership design:** Used Code0 to work through the project membership model and a project-level permission design for Owner, Admin, Developer, and Tester.
3. **ProjectMember model:** Asked Code0 to implement the first phase of the team-membership work by adding the ProjectMember model.
4. **Backend authorization:** Asked Code0 to implement backend project authorization while preserving existing project-owner access and legacy membership compatibility. The requested phase explicitly excluded database migrations and frontend changes.

Only describe Code0 work that you personally requested, reviewed, and can explain. Review the actual changes and test results before presenting this project.

### ChatGPT

ChatGPT was also used for project planning, explaining technical concepts, troubleshooting, reviewing proposed changes, preparing documentation, and guiding manual verification. Code changes suggested by AI were reviewed and the application was run and tested locally.

## Testing and validation

Development validation included:
- Backend authorization unit tests.
- Frontend production build.
- MongoDB connection verification.
- Manual checks of login and registration.
- Manual role-based checks for Owner, Admin, Developer, and Tester.
- Manual checks of project, task, Testing Center, test execution, and bug-reporting workflows.

Manual checks are development checks, not a claim of comprehensive automated integration or security testing.

## Security notes

- Never commit `.env` files, passwords, database credentials, or JWT secrets.
- Use a strong private `JWT_SECRET`; do not use a development fallback in production.
- Use HTTPS and review authentication, authorization, input validation, and deployment configuration before production use.
- This project is an educational/development application and has not been represented as production-security audited.

## Future enhancements

- Automated end-to-end and database integration tests.
- Test execution reports and export.
- Notifications and reminders.
- Bug evidence attachments.
- Advanced project analytics.
- Cloud deployment and GitHub integration.

## Repository

**GitHub:** https://github.com/misbakhan72149-stack/DevFlow_MERN_Ready_to_Run

**Project:** DevFlow – MERN Stack Project Management & QA Testing Platform
