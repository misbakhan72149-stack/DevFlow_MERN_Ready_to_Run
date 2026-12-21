# DevFlow – MERN Stack Project Management & QA Testing Platform

DevFlow is a full-stack project management and quality assurance platform built using the MERN stack. It helps teams organize projects, manage tasks, collaborate with team members, track development progress, and perform software testing from a centralized application.

The platform provides role-based project access for Owners, Admins, Developers, and Testers. It also includes a Testing Center for managing test cases, recording test executions, reporting bugs, and tracking testing progress.

## 1. Key Features

### User Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected routes and authenticated API requests.

### Project Management
- Create, view, update, and delete projects.
- Organize project tasks.
- Track project progress.
- Manage project team members.

### Team Management and Role-Based Access

DevFlow supports four project-level roles:

| Role | Responsibilities |
|---|---|
| Owner | Full project control, team management, role management, and project administration. |
| Admin | Manage project activities, team members, and tasks according to permissions. |
| Developer | Work on assigned development tasks and update task progress. |
| Tester | Access testing functionality, manage test cases, execute tests, and report bugs. |

Role-based authorization is implemented on the backend to protect project resources and restrict unauthorized operations.

### Task Management
- Create and manage tasks.
- Assign tasks to team members.
- Set task priorities and due dates.
- Update task statuses.
- Track task progress.
- Add comments to tasks.

### Testing Center – Quality Assurance

The Testing Center provides dedicated functionality for software testing.

- Create and manage test cases.
- Define test scenarios and expected results.
- Execute test cases.
- Record Pass, Fail, and Blocked test results.
- Maintain test execution history.
- Report bugs discovered during testing.
- Track and update bug statuses.
- Support retesting and quality tracking.

### Dashboard
- View project and task statistics.
- Track project activities.
- Monitor development progress.

## 2. Technologies Used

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
- JSON Web Token (JWT)
- bcrypt

### Database
- MongoDB
- Mongoose

### Development Tools
- Visual Studio Code
- Git and GitHub
- Code0 AI Coding Assistant
- MongoDB Compass

## 3. Application Architecture

DevFlow follows a client-server architecture based on the MERN stack.

### Architecture Components

1. **React Frontend:** Provides the user interface for project management, team collaboration, task management, and testing.
2. **Axios:** Connects the frontend with backend REST APIs.
3. **Express.js Backend:** Handles API requests and application logic.
4. **JWT Authentication Middleware:** Verifies user authentication.
5. **Role-Based Authorization:** Checks project membership and permissions before allowing protected operations.
6. **Mongoose:** Provides database connectivity and data modeling.
7. **MongoDB:** Stores application data such as users, projects, tasks, memberships, test cases, and related records.

### Architecture Flow

```text
User
  |
  v
React Frontend
  |
  v
Axios HTTP Requests
  |
  v
Express.js REST API
  |
  v
JWT Authentication
  |
  v
Project Role Authorization
  |
  v
Mongoose
  |
  v
MongoDB Database
```

## 4. Project Structure

```text
DevFlow_MERN_Ready_to_Run/
│
├── client/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── .env.example
│
├── server/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── package.json
│   └── .env.example
│
├── CODE0_GUIDE.md
├── INTERVIEW_GUIDE.md
├── README.md
└── .gitignore
```

## 5. Requirements

Before running the application, install:

- Node.js 18 or above
- npm
- MongoDB local installation or MongoDB Atlas account
- Visual Studio Code
- Git

## 6. Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/misbakhan72149-stack/DevFlow_MERN_Ready_to_Run.git

cd DevFlow_MERN_Ready_to_Run
```

### Step 2: Backend Setup

Open a terminal:

```bash
cd server
npm install
```

Create a `.env` file using the provided `.env.example` file.

Configure the MongoDB connection string and JWT secret using the variable names specified in the example file.

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health Check:

```text
http://localhost:5000/api/health
```

### Step 3: Frontend Setup

Open a second terminal in the project folder:

```bash
cd client
npm install
```

Create the frontend `.env` file using the provided `.env.example` file and configure the variables as specified.

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

### Step 4: Run Tests and Production Build

Backend tests (from the server directory):

```bash
npm test
```

Frontend production build (from the client directory):

```bash
npm run build
```

## 7. How to Use the Application

1. Open the DevFlow application in your browser.
2. Register a new account or log in.
3. Create a project.
4. Manage project team members and assign appropriate roles.
5. Create tasks and assign them to developers.
6. Update task priorities, due dates, and statuses.
7. Use comments to communicate about tasks.
8. Open the Testing Center to create and manage test cases.
9. Execute test cases and record Pass, Fail, or Blocked results.
10. Report bugs and track their status.

## 8. Screenshots

### Login Page

![DevFlow Login Page](./Screenshot%202026-12-21%20143136.png)

### Registration Management Page

![DevFlow Registration Page](./Screenshot%202026-12-21%20150518.png)

### Task Management Page

![DevFlow Task Management Page](./Screenshot%202026-12-21%20150301.png)

Additional screenshots of the dashboard, team management, and Testing Center can be added here as the final application screens are verified.

## 9. AI Development Experience – Code0

Code0, an AI coding assistant available as a Visual Studio Code extension, was used as a development support tool during the development of DevFlow.

The purpose of using Code0 was to improve development productivity, understand the existing codebase, assist with implementation, and troubleshoot technical issues.

AI-generated suggestions were reviewed and tested during development. The final implementation was validated through local application testing and code review.

### Specific Development Tasks Using Code0

1. **Repository Analysis:** Used AI assistance to understand the existing MERN project structure, frontend components, backend routes, and application workflow.

2. **Team-Based Project Access:** Worked on designing project membership and role-based authorization for Owner, Admin, Developer, and Tester roles.

3. **Backend Authorization:** Used AI-assisted development to work on project membership handling, authorization middleware, and protected project operations.

4. **Testing Center Development:** Worked on test case management, test execution statuses, execution history, and bug reporting functionality.

5. **Debugging and Code Improvement:** Used AI assistance to investigate implementation issues, improve existing code, and support frontend and backend validation.

AI assistance supported development, but understanding, reviewing, and validating the implementation remain important responsibilities of the developer.

## 10. Testing and Validation

The following validation activities are part of the project development process:

- Backend authorization unit tests.
- Frontend production build.
- MongoDB connection verification.
- User authentication and registration testing.
- Project and task management testing.
- Team membership and role permission testing.
- Testing Center workflow testing.
- Bug reporting and status tracking testing.

Run the backend tests and frontend build using the commands provided in the Installation section.

## 11. Security Considerations

- Protected APIs use JWT authentication.
- Passwords are hashed using bcrypt.
- Project-level authorization restricts access to protected resources.
- Environment variables are used for sensitive configuration.
- `.env` files and database credentials should never be uploaded to GitHub.
- For production deployment, use HTTPS and review authentication, authorization, and application security.

## 12. Future Enhancements

- Automated test execution and test reports.
- Email and in-app notifications.
- File attachments for bug evidence.
- Advanced project analytics.
- GitHub integration for development workflow tracking.
- Deployment to a cloud hosting platform.

## 13. Developer Information

**Project Name:** DevFlow  
**Project Type:** Full-Stack MERN Application  
**Technology Stack:** MongoDB, Express.js, React.js, Node.js  
**AI Development Tool:** Code0  

**GitHub Repository:**  
https://github.com/misbakhan72149-stack/DevFlow_MERN_Ready_to_Run

---

Developed as a full-stack MERN project with AI-assisted development support.
