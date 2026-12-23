# OpsBoard

When something breaks in production, the story usually ends up scattered across chat threads: who noticed it, who's fixing it, what's already been tried. OpsBoard is my attempt at a simpler alternative. It's a small incident tracker where a team can log a problem, follow it through to a fix, and keep a clear record of what happened.

I built it for the Frigga Cloud Software Developer Intern challenge, using the MERN stack.

## What it does

- **Sign up and log in.** Passwords are hashed and sessions use JWT.
- **Two roles.** Admins manage the list of services. Members report and update incidents.
- **Services.** Admins can add, rename and delete them. A service that still has incidents can't be deleted, so history never gets orphaned.
- **Incidents.** Anyone logged in can report one with a service and a severity from low to critical.
- **A sensible workflow.** An incident moves from `open` to `investigating` to `resolved`, and can be reopened. Skipping steps, such as going straight from open to resolved, is rejected.
- **A timeline.** Every status change needs a note, so the incident page reads like a short story of what went wrong and how it was fixed.
- **A dashboard.** It shows open incidents by severity and the average time to resolve, with filters and pagination.
- **A public status page.** Anyone can see which services are working. It deliberately shows no incident titles, notes or user names.

## Built with

- **Database:** MongoDB and Mongoose
- **Backend:** Node.js, Express 5, Zod for validation, JSON Web Tokens, bcryptjs and Helmet
- **Frontend:** React 18, React Router, Axios and Vite
- **Tests:** Jest, Supertest and mongodb-memory-server
- **AI assistance:** the Code0 VS Code extension

## How it's put together

```
opsboard/
├── server/
│   ├── src/
│   │   ├── app.js            Express app and the public status route
│   │   ├── server.js         Starts the server and connects to MongoDB
│   │   ├── models/           User, Service, Incident (timeline lives inside it)
│   │   ├── routes/           auth, services, incidents
│   │   └── middleware/       login check, roles, validation, error handler
│   ├── scripts/make-admin.js Turns a user into an admin
│   └── tests/api.test.js
└── client/
    └── src/
        ├── api.js            Axios setup and a small data-fetching hook
        └── pages/            Login, Dashboard, Incident, Services, Status
```

A request goes from the React page through Axios to an Express route. There it passes the login and role checks, Zod validation and the Mongoose model before reaching MongoDB. Errors all end up in one handler that returns a simple `{ message }` with the right status code (400, 401, 403, 404 or 409).

A few choices worth explaining:

- **The timeline is embedded in the incident.** It's always read together with the incident and stays small. If it ever grew very large, I'd move it to its own collection.
- **Optimistic concurrency is switched on.** If two people change the same incident at once, the second save is refused with a 409 instead of silently overwriting the first.
- **Roles are enforced on the server.** The frontend hides buttons, but that's only for convenience.
- **Nobody can pick their own role.** Admins are created with a script, so no one can sign up as an admin.

### API at a glance

| Endpoint | Who can use it | What it does |
|---|---|---|
| `POST /api/auth/register` and `/login` | Anyone | Create an account or log in |
| `GET /api/status` | Anyone | Service health, no private data |
| `GET, POST /api/services` | Logged in / admin | List and add services |
| `PUT, DELETE /api/services/:id` | Admin | Edit and delete services |
| `GET /api/incidents` | Logged in | List, with `status`, `severity`, `service` and `page` filters |
| `POST /api/incidents` | Logged in | Report an incident |
| `GET /api/incidents/:id` | Logged in | One incident with its timeline |
| `PATCH /api/incidents/:id/status` | Logged in | Change status, with a note |
| `GET /api/incidents/stats` | Logged in | Numbers for the dashboard |

## Getting started

You'll need Node.js 22.12 or newer (24 LTS is ideal), Git, and MongoDB, either installed locally or as a free Atlas cluster.

```bash
git clone https://github.com/meetjadhav999/opsboard.git
cd opsboard

# Backend
cd server
npm install
cp .env.example .env        # on Windows: copy .env.example .env

# Frontend
cd ../client
npm install
```

Then open `server/.env` and fill it in:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/opsboard
JWT_SECRET=a_long_random_string_of_your_own
```

The frontend talks to `http://localhost:5000/api` by default. If your backend runs elsewhere, set `VITE_API_URL` in `client/.env`.

## Running it

Open two terminals.

```bash
# Terminal 1: the API
cd server
npm run dev

# Terminal 2: the website
cd client
npm run dev
```

Open the address Vite prints, usually http://localhost:5173.

To try the admin side, register an account, then run this inside `server` with your own email:

```bash
node scripts/make-admin.js you@example.com
```

Log out and back in, and the **Services** page will let you add services.

## Testing

```bash
cd server
npm test
```

The automated tests run against an in-memory database, so they won't touch your real data. They cover:

- a wrong password returns 401
- a member trying to delete a service returns 403
- jumping from `open` straight to `resolved` returns 409
- a malformed ID returns 400

**What I tested by hand:** [EDIT THIS TO MATCH WHAT YOU REALLY DID]

- Registering, logging in and logging out
- Adding a service as an admin, and checking that a member can't
- Reporting an incident and moving it through every status with notes
- Checking that dashboard numbers and the status page update
- Trying empty, invalid and duplicate input

**Bugs I found and fixed:** [ADD YOUR REAL ONES. For example: new users saw an empty Service dropdown with no explanation.]

## Screenshots

| Dashboard | Incident timeline |
|---|---|
![project screenshot](screenshots/image1.png)

| Services | Public status page |
|---|---|
| ![Services](screenshots/services.png) | ![Status](screenshots/status.png) |

## Working with Code0

I used the Code0 VS Code extension together with claude while building this. I treated it like a quick pair-programming partner: I'd ask for a plan first, read it, then review every change before accepting it, and run the code and tests myself.

I also used Claude (Anthropic) in a chat window for the initial project idea and the first version of the backend and frontend. I then read through that code, ran it, tested it and changed parts of it.

## Where i used Code 0

1. it help me fixed the issue of empty service messages
code 0 did an small change in dashboard.jsx to fix that issue

2. extra test 
code 0 added new tests for testing logins

3. understanding the code
it help me understand the code with complete walkthrough
## Known limitations

- There's no rate limiting on login yet, so password guessing isn't slowed down.
- Any logged-in member can update any incident. There are no per-incident permissions.
- The login token is kept in `localStorage`, which a cross-site scripting attack could read. There are also no refresh tokens.
- The services list isn't paginated, and deleted services can't be restored.
- Only the backend has automated tests. I tested the frontend by hand.
- There are no email or chat notifications when an incident changes.
- The public status page shows service names to anyone, by design.

## What I'd do next

- Give each service a team and an on-call owner
- Flag incidents that stay open too long for their severity
- Ask for a root cause and a prevention step when closing an incident
- Add Docker Compose and a GitHub Actions workflow to run the tests
