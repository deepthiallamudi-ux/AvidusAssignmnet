# AVIDUS Backend API

Express and MongoDB API for role-based authentication, admin user management, task permissions, analytics, and activity logs.

## Setup

```bash
npm install
```

Create a `.env` file when using non-default settings:

```bash
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/avidus_assignment
JWT_SECRET=replace-this-secret
JWT_EXPIRES_IN=7d
```

Seed demo users and tasks after MongoDB is running:

```bash
npm run seed
```

Start the API:

```bash
npm run dev
```

## Demo Credentials

Admin: `admin@avidus.com` / `admin123`

User: `user@avidus.com` / `user123`

## Permissions

Admins can view all users, manage user status, delete users, view all tasks, delete any task, view analytics, and view activity logs.

Users can create, view, update, and delete only their own tasks.

## Routes

`POST /api/auth/login`

`GET /api/users`

`PATCH /api/users/:id/status`

`DELETE /api/users/:id`

`GET /api/tasks`

`POST /api/tasks`

`PUT /api/tasks/:id`

`DELETE /api/tasks/:id`

`GET /api/activity-logs`

`GET /api/analytics`
