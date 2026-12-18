# Taskpad: Personal To-Do App

A multi-user personal task manager built with the MERN stack. Every user signs in to their own account and can only view and change their own tasks.

Built by **Karan Mahapadi** for the GetFly Technologies internship assignment.

## Key features

- **User accounts:** register, log in and log out. Passwords are hashed with bcrypt.
- **Task management:** create, view, edit and delete tasks, and mark them complete or reopen them.
- **Task details:** title, description, priority (low, medium, high) and due date and time (12-hour AM/PM).
- **Task overview:** All, Pending, Upcoming, Overdue and Completed views, each with a live count.
- **Search and filter:** search by title or description and filter by priority. The sidebar counts follow the search and priority filters.
- **Profile:** view and update name and email, and change password (requires the current password).
- **Privacy:** every task belongs to the user who created it, enforced in the backend.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React.js (Vite), React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |

## Project structure

```
Personal-To-Do-List/
├── backend/
│   ├── server.js              # app setup and database connection
│   ├── models/
│   │   ├── User.js            # user schema, password hashing
│   │   └── Task.js            # task schema (includes the owner)
│   ├── middleware/
│   │   └── auth.js            # verifies the JWT and sets req.userId
│   └── routes/
│       ├── auth.js            # register and login
│       ├── tasks.js           # task CRUD, search, filters, counts
│       └── profile.js         # profile and change password
├── frontend/
│   └── src/
│       ├── api.js             # fetch helper that adds the token
│       ├── AuthContext.jsx    # logged-in user state
│       ├── App.jsx            # routes and protected pages
│       ├── pages/             # Login, Register, Dashboard, Profile
│      └── components/        # Layout, TaskForm, TaskItem
|
|____screenshots

```

## How to run

**Requirements:** Node.js 18 or newer, and a MongoDB database (local, or a free MongoDB Atlas cluster).

### 1. Clone the repository

```bash
git clone https://github.com/karan-18ds/personal-todo.git
cd personal-todo
```

### 2. Backend

```bash
cd backend
npm install
```

Create a file named `.env` inside `backend/` (copy `.env.example`) and fill in your own values:

```bash
copy .env.example .env      # Windows
cp .env.example .env        # Mac / Linux
```

Then start the server:

```bash
npm run dev
```

The API runs on http://localhost:5000. You should see `API running` in the terminal.

### 3. Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser. The Vite dev server forwards `/api` requests to the backend on port 5000, so both servers must be running.

### Environment variables (`backend/.env`)

| Variable | Description |
| --- | --- |
| `PORT` | Port for the API (default `5000`) |
| `MONGO_URI` | MongoDB connection string, including the database name (for example `.../personal-todo`) |
| `JWT_SECRET` | A long random string used to sign login tokens |

You can generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The real `.env` file is never committed. The repository only contains `.env.example` with placeholder values.

### Setup notes

- With MongoDB Atlas, allow your IP address under **Network Access** and use a database user with read and write access.
- If your password contains special characters such as `@` or `#`, the connection string will fail, so use letters and numbers.
- Restart the backend after changing `.env`.

## How user accounts and private tasks work

1. **Register and login:** the server hashes the password with bcrypt and returns a signed JWT. Login returns the same error for a wrong email or a wrong password.
2. **Every request:** the React app sends `Authorization: Bearer <token>`. The `auth` middleware verifies the token, checks the user exists and sets `req.userId`. The client cannot set or change this value.
3. **Ownership:** each task has a required `user` field, set by the server from `req.userId`. A `user` value sent in a request body is ignored, because only whitelisted fields (title, description, priority, due date) are accepted.
4. **Every task query includes the owner:**
   - list, search, filters and counts use `{ user: req.userId, ... }`
   - view, edit and complete or reopen use `findOne({ _id, user: req.userId })`
   - delete uses `deleteOne({ _id, user: req.userId })`
5. **Other users' tasks return 404.** A task that belongs to someone else looks the same as a task that does not exist, so task ids cannot be probed.

There is no admin login, no task sharing and no assigning tasks to other users. Hiding tasks in the interface is not relied on: the restriction is enforced in the backend for every task operation.

### How the privacy rule was tested

With two accounts (A and B), using A's token against B's task:

- `PUT /api/tasks/<B's task id>` returns `404`
- `PATCH /api/tasks/<B's task id>/toggle` returns `404`
- `DELETE /api/tasks/<B's task id>` returns `404`
- `GET /api/tasks` does not include B's tasks

Using B's own token on the same task works normally. A second user registered in a private browser window sees none of the first user's tasks.

## API overview

All routes except `/api/auth/*` require a valid token.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/profile` | Get own profile |
| PUT | `/api/profile` | Update name and email |
| PUT | `/api/profile/password` | Change password |
| GET | `/api/tasks?status=&priority=&search=` | List own tasks (`status`: pending, completed, overdue, upcoming) |
| GET | `/api/tasks/stats?priority=&search=` | Counts for each view |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Edit a task |
| PATCH | `/api/tasks/:id/toggle` | Complete or reopen a task |
| DELETE | `/api/tasks/:id` | Delete a task |

**Overdue** means not completed and the due date has passed. **Upcoming** means not completed and the due date is in the future.
## Screenshots

### Login
![Login page](screenshots/Login1.png)

### Create account
![Create account page](screenshots/Createaccont.png)

### Dashboard
![Dashboard with task views, search and filters](screenshots/Dashboard.png)

### Add task
![Add task form](screenshots/Addtask.png)

### Profile
![Profile page](screenshots/Profile.png)

## Possible improvements

- Store the token in an httpOnly cookie instead of `localStorage`
- Refresh tokens and password reset by email
- Pagination for long task lists
- Automated tests for the privacy rules
