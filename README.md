# Project Camp Backend

Project Camp is a work-in-progress app for teams to organize projects, share notes, and see what needs to get done. Imagine a team planning a workshop. They could create a project, assign someone to book a venue, break that job into smaller steps, and mark it as done when the venue is confirmed.

This repository contains the **backend**, the part of the app that runs behind the scenes. It receives requests, checks them, and stores or retrieves information. A separate **frontend** would provide the screens, forms, and buttons people use.

I’m building Project Camp as a small side project to enjoy writing code, revisit backend fundamentals, and try ideas at my own pace.

## What works today and what’s planned

| Area                  | Status                                                                                                                                                                                                                                                   |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Server and database   | The server connects to a database and answers a health check so you can tell it’s running.                                                                                                                                                               |
| Accounts              | The server can create accounts, sign users in and out, show the signed-in user’s profile, and change their password. Email confirmation, forgotten-password recovery, and sign-in renewal routes are present and still need work to function end to end. |
| Projects and teamwork | Creating projects, inviting teammates, assigning tasks, tracking subtasks, attaching files, and sharing notes are planned.                                                                                                                               |

The planned permissions give admins control over projects and membership, let project admins manage tasks, and let members view tasks and mark subtasks as complete. [See the product plan for the full feature list and permissions.](./PRD.md)

## How the backend works

Take account creation as an example. A form could send the server a username, email address, and password. The server checks that the required fields are filled in, looks for an existing account with the same username or email, and saves the account with a password hash. It then sends back a reply that the form can use to tell the person what happened.

- **REST API and endpoints.** The API is how another app talks to the server over the web. Each action has a method and an address, together called an endpoint. `POST /api/v1/auth/register` submits registration details, and `GET /api/v1/healthcheck` asks if the server is running.
- **Requests, responses, and JSON.** A request asks the server to do something. A response is the reply. JSON is a text format for sending structured information, such as an email address or a success message.
- **Routes, controllers, and middleware.** A route directs a request to the right place. A controller does the requested work, such as creating an account. Middleware runs along the way and can check the input or confirm who is signed in.
- **Database and models.** MongoDB stores account records so they survive a server restart. Mongoose defines what those records can contain, such as a username and email address, and helps the server read and write them.
- **Password hashing.** The server uses bcrypt to turn a password into a one-way fingerprint called a hash and saves that fingerprint. When someone signs in, bcrypt checks whether the password they entered matches the saved fingerprint.
- **Authentication and tokens.** Authentication answers “Who is signed in?” After a successful login, the server issues two signed digital passes called JSON Web Tokens (JWTs). The access token lets the app do things like fetch a profile. The refresh token is intended to renew access when the access token expires.
- **Authorization and roles.** Authorization answers “What is this person allowed to do?” The project plans to use roles so that, for example, only an admin can remove a teammate from a project.
- **Browser access and CORS.** A frontend and an API can run at different addresses. Cross-Origin Resource Sharing (CORS) is how the API tells the browser which other websites can read its replies.

The code is written in **JavaScript**. **Node.js** runs it on the server, **Express** handles web requests, and **express-validator** checks incoming data. **Mailgen** prepares account emails and **Nodemailer** sends them through a configured email service. **dotenv** loads local settings from a `.env` file, and **Prettier** keeps the code formatting consistent.

## Try the server on your computer

You’ll need Git, Node.js 20.19 or later with npm, and a running MongoDB database. The example uses a database on your computer. If you use a hosted database, use the connection address it gives you.

1. Download the project and install the libraries it uses.

   ```bash
   git clone https://github.com/devansh05/project-camp-backend.git
   cd project-camp-backend
   npm ci
   ```

2. Create a file named `.env` next to `package.json` with these settings. `PORT` is the number the server listens on. `MONGO_URI` is the database address. Git is configured to ignore `.env` so local settings and credentials stay out of commits.

   ```dotenv
   PORT=8000
   MONGO_URI=mongodb://127.0.0.1:27017/project-camp
   ```

3. Start the server. It begins accepting requests after MongoDB connects. The `dev` command restarts the server when you edit the code. Use `npm start` for a normal start.

   ```bash
   npm run dev
   ```

4. Open the health check in a browser. Look for `"message": "Server is running"` inside `data`. If you chose a different port, replace `8000` in the address. [Open the local health check.](http://localhost:8000/api/v1/healthcheck)

The settings above are enough for the health check. If you’re working on sign-in, set separate values for `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET`, plus token lifetimes such as `ACCESS_TOKEN_EXPIRY=15m` and `REFRESH_TOKEN_EXPIRY=7d`. Email testing uses the `MAILTRAP_SMTP_HOST`, `MAILTRAP_SMTP_PORT`, `MAILTRAP_SMTP_USER`, and `MAILTRAP_SMTP_PASS` settings. The password recovery email uses `FORGOT_PASSWORD_REDIRECT_URL` as the base address of a frontend reset page.

## Where to look in the code

| Location                                 | What you’ll find                                                                       |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| `src/index.js` and `src/app.js`          | Server startup and web request setup.                                                  |
| `src/routes/` and `src/controllers/`     | The available endpoints and what they do.                                              |
| `src/middlewares/` and `src/validators/` | Checks for input and signed-in users.                                                  |
| `src/db/` and `src/models/`              | How the server connects to the database and what an account record looks like.         |
| `src/utils/`                             | Shared code for replies, errors, and emails, plus the planned roles and task statuses. |
