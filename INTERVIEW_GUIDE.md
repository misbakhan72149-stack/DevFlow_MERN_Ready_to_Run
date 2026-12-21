# DevFlow interview guide

## 60–90 second introduction
"DevFlow is a MERN-stack project and task management application for software development teams. It centralizes projects, tasks, ownership, priorities, due dates and progress. React provides the UI, Express and Node.js expose REST APIs, and MongoDB stores users, projects, tasks and comments. Passwords are hashed with bcrypt and protected routes use JWT authentication. I used Code0 as a development assistant to understand the codebase, review validation and prepare test cases; I reviewed suggestions and tested behavior myself."

## Demo sequence
1. Register and log in.
2. Create project "E-commerce Website".
3. Add tasks: "Build login page", "Create product API", "Write checkout tests".
4. Set a task to High priority and add a due date.
5. Register another user in a second browser/private window and assign a task to them.
6. Move a task through To Do → In Progress → Review → Done.
7. Open task details and add a comment.
8. Return to dashboard and explain task counts and completion percentage.
9. Demonstrate search/status filter and invalid form handling.
10. Show your actual Code0 prompt log.

## Common questions
**What problem does it solve?** It centralizes project tasks, ownership, priorities and progress rather than scattering updates across messages or spreadsheets.
**What is MERN?** MongoDB, Express.js, React.js and Node.js.
**Architecture?** React calls Express REST APIs through Axios. JWT middleware verifies protected requests. Route handlers validate data and use Mongoose to read/write MongoDB. JSON responses update React state.
**CRUD?** Create, Read, Update and Delete. Projects and tasks support these operations.
**Authentication?** bcrypt hashes passwords; login compares the password and issues a signed JWT; the client sends it as a Bearer token.
**What is a sprint?** A time-boxed Agile iteration. Sprint planning is not implemented in this starter; describe it as future work.
**Code0 usage?** Explain a real prompt, suggestion, your decision and test. Do not invent activity.

Future work: role-based permissions, project membership, sprint planning, notifications, attachments, pagination, automated tests, audit logs and secure HTTP-only cookies.
