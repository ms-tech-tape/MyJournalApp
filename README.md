
# 📔 My Journal App

A personal journaling web application built with React, Node.js, Express, and MongoDB. Create an account, securely manage journal entries, record your mood, and access your journal through a responsive web interface.

<p align="center">
  <a href="https://my-journal-app-indol.vercel.app/">
    <strong>🌐 Live Application</strong>
  </a>
</p>

## 🌟 Features

- User registration and email/password authentication using Better Auth.
- Username-based account registration.
- Secure session-based authentication using cookies.
- Optional Google social authentication.
- Journal management through REST APIs and oRPC procedures.
- User-specific journal ownership and access protection.
- Record moods with journal entries.
- Search and manage journal entries.
- MongoDB database integration using MikroORM and Mongoose.
- Offline journal access using IndexedDB and Dexie.
- Automatic synchronization of pending journal changes when connectivity returns.
- Progressive Web App (PWA) support.
- Responsive user interface.
- Dark mode.
- REST API documentation with Swagger UI.
- Docker and Docker Compose support.

## 🛠️ Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, JavaScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS 4, CSS |
| Icons | Lucide React |
| Backend | Node.js, Express 5 |
| Database | MongoDB |
| Database ODM | Mongoose |
| ORM | MikroORM |
| Authentication | Better Auth |
| Authentication Adapter | Better Auth MongoDB Adapter |
| RPC Layer | oRPC |
| Validation | Zod |
| Security | Helmet, CORS, express-rate-limit |
| Offline Storage | IndexedDB, Dexie |
| PWA | vite-plugin-pwa, Workbox |
| API Documentation | Swagger UI, OpenAPI |
| Testing | Node.js Test Runner, Supertest |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |
| Deployment | Vercel, Render, MongoDB Atlas |

---

## 🏗️ Project Architecture

```text
MyJournalApp/
│
├── backend/
│   ├── config/
│   │   ├── auth.js
│   │   ├── db.js
│   │   └── mikro-orm.js
│   │
│   ├── entities/
│   │   └── Journal.entity.js
│   │
│   ├── controllers/
│   │   └── journalController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   └── Journal.js
│   │
│   ├── routes/
│   │   └── journalRoutes.js
│   │
│   ├── rpc/
│   │   └── router.js
│   │
│   ├── services/
│   │   └── journalService.js
│   │
│   ├── tests/
│   ├── API_DOCUMENTATION.md
│   ├── swagger.js
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   ├── my-journal-192.png
│   │   └── my-journal-512.png
│   │
│   ├── src/
│   │   ├── db/
│   │   │   └── journalDatabase.js
│   │   ├── auth-client.js
│   │   ├── orpc.js
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── Auth.jsx
│   │   └── main.jsx
│   │
│   ├── vite.config.js
│   └── package.json
│
├── compose.yaml
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Install the following:

- [Node.js](https://nodejs.org/)
- npm
- [MongoDB Atlas](https://www.mongodb.com/products/platform/atlas) account or a local MongoDB instance
- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (optional)

### 1. Clone the repository

```bash
git clone https://github.com/ms-tech-tape/MyJournalApp.git
cd MyJournalApp
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure backend environment variables

Create a `.env` file inside the `backend` directory.

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

BETTER_AUTH_SECRET=your_secure_random_secret
BETTER_AUTH_URL=http://localhost:5000

FRONTEND_URL=http://localhost:5173

# Optional: Google social authentication
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

Replace the example values with your own configuration.

**Important:**

- Keep `.env` files out of version control.
- Never expose database credentials or authentication secrets.
- Use a strong, randomly generated `BETTER_AUTH_SECRET`.
- Google authentication requires valid OAuth credentials.

### 4. Start the backend

From the `backend` directory:

```bash
npm run dev
```

Backend:

```text
http://localhost:5000
```

### 5. Install frontend dependencies

Open another terminal from the project root:

```bash
cd frontend
npm install
```

### 6. Configure frontend environment variables

Create a `.env` file inside the `frontend` directory.

```env
VITE_API_URL=http://localhost:5000
```

This variable specifies the backend URL used by the frontend API and oRPC client.

### 7. Start the frontend

From the `frontend` directory:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

---

## 🔐 Authentication

My Journal uses **Better Auth** for authentication and session management.

Authentication features include:

- Email and password registration.
- Email and password login.
- Username support during registration.
- Secure password hashing.
- Server-managed sessions.
- Cookie-based authentication.
- Session persistence across page refreshes.
- Logout and session termination.
- Optional Google OAuth authentication.

### Authentication architecture

**Backend:**

- Better Auth is configured in `backend/config/auth.js`.
- MongoDB is used through the Better Auth MongoDB adapter.
- Authentication requests are handled through the `/api/auth/*` catch-all route.
- Protected application operations validate the user's active session.

**Frontend:**

- Better Auth React client is configured in `frontend/src/auth-client.js`.
- `authClient.useSession()` manages the current authentication session.
- Authentication requests use the Better Auth client SDK.
- API requests include credentials for cookie-based sessions.

The application no longer relies on manually generated JWT Bearer tokens or frontend local-storage authentication tokens.

---

## 🗄️ Database and ORM

My Journal uses MongoDB as its primary database.

Two database technologies are used:

### Mongoose

Mongoose manages the existing MongoDB connection and existing application models.

### MikroORM

MikroORM provides entity-based database operations for journal management.

Current implementation:

- MikroORM is configured in `backend/config/mikro-orm.js`.
- Journal entity is defined in `backend/entities/Journal.entity.js`.
- Journal database operations are implemented in `backend/services/journalService.js`.
- MongoDB ObjectIds are used to identify journal entries and their owners.
- Journal ownership is enforced through user-specific database queries.
- Client identifiers support idempotent journal creation during offline synchronization.

The existing MongoDB database and journal records are retained.

---

## 🔌 oRPC Integration

My Journal uses **oRPC** to provide a structured RPC communication layer between the React frontend and Express backend.

### Architecture

```text
React Frontend
      |
      v
Frontend oRPC Client
      |
      v
Express Backend
      |
      v
oRPC Handler
      |
      v
Authentication Middleware
      |
      v
Journal Procedures
      |
      v
MikroORM Journal Service
      |
      v
MongoDB
```

### Backend configuration

The oRPC router is defined in:

```text
backend/rpc/router.js
```

The RPC handler is mounted in:

```text
backend/app.js
```

RPC endpoint prefix:

```text
/rpc
```

### Frontend configuration

The oRPC client is configured in:

```text
frontend/src/orpc.js
```

The frontend API adapter is maintained in:

```text
frontend/src/api.js
```

### Journal procedures

| Procedure | Description |
|---|---|
| `health` | Check oRPC availability |
| `journals.list` | Retrieve the authenticated user's journals |
| `journals.get` | Retrieve a specific journal |
| `journals.create` | Create a journal entry |
| `journals.update` | Update a journal entry |
| `journals.delete` | Delete a journal entry |

oRPC uses Zod schemas for input validation and Better Auth sessions for protected operations.

The existing REST journal endpoints are retained for compatibility.

---

## 📚 API Documentation

The backend provides REST APIs for authentication and journal management.

**Production API documentation:**

https://myjournalapp-zgdw.onrender.com/api-docs

**OpenAPI JSON specification:**

https://myjournalapp-zgdw.onrender.com/api-docs.json

**Backend health check:**

https://myjournalapp-zgdw.onrender.com/api/health

### REST API Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/` | Backend status | No |
| GET | `/api/health` | Health check | No |
| ALL | `/api/auth/*` | Better Auth authentication routes | Depends on operation |
| POST | `/api/journals` | Create a journal entry | Yes |
| GET | `/api/journals` | Get user's journal entries | Yes |
| GET | `/api/journals/:id` | Get one journal entry | Yes |
| PUT | `/api/journals/:id` | Update a journal entry | Yes |
| DELETE | `/api/journals/:id` | Delete a journal entry | Yes |


### Health Monitoring

My Journal includes four infrastructure health-check endpoints to monitor the backend application and MongoDB database.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Checks the overall health of the backend and database. |
| GET | `/api/health/live` | Checks whether the backend process is running. |
| GET | `/api/health/ready` | Checks whether the application is ready to handle requests. |
| GET | `/api/health/database` | Checks MongoDB database connectivity. |

**Health Check Responses:**

- `200 OK`: The health check is successful.
- `503 Service Unavailable`: A required service is unavailable.

**Implementation:**

- `backend/controllers/healthController.js` contains the health-check logic.
- `backend/routes/healthRoutes.js` defines the health-check routes.
- Health routes are registered in `backend/app.js`.
- All four endpoints are documented using Swagger and OpenAPI.
- MongoDB connectivity is verified using the database ping operation.

**Production Health Checks:**

| Endpoint | Production URL |
|---|---|
| Overall Health | [Check Health](https://myjournalapp-zgdw.onrender.com/api/health) |
| Liveness | [Check Liveness](https://myjournalapp-zgdw.onrender.com/api/health/live) |
| Readiness | [Check Readiness](https://myjournalapp-zgdw.onrender.com/api/health/ready) |
| Database | [Check Database](https://myjournalapp-zgdw.onrender.com/api/health/database) |

All four production health-check endpoints were tested successfully after deployment.


### oRPC Endpoint

```text
POST /rpc/{procedure}
```

Examples:

```text
POST /rpc/health
POST /rpc/journals/list
POST /rpc/journals/create
POST /rpc/journals/update
POST /rpc/journals/delete
```

Better Auth manages authentication endpoints. The previous custom `/api/auth/register` and `/api/auth/login` endpoints are no longer used.

For detailed REST request bodies, response examples, validation rules, and error codes, see:

[`backend/API_DOCUMENTATION.md`](backend/API_DOCUMENTATION.md)

---

## 📶 Offline Support and PWA

My Journal supports offline access through Progressive Web App technology.

### Offline capabilities

- Journal data is stored locally using IndexedDB and Dexie.
- Pending journal creations, updates, and deletions are tracked.
- Changes can be synchronized with the backend when connectivity returns.
- Client-side identifiers help prevent duplicate journal creation during synchronization.
- The application can be installed as a PWA.

The application uses Workbox and `vite-plugin-pwa` for service worker and caching functionality.

---

## 🐳 Docker Setup

The project includes Docker support for running the frontend and backend as containers.

From the project root:

```bash
docker compose up --build
```

To run containers in the background:

```bash
docker compose up --build -d
```

To stop containers:

```bash
docker compose down
```

Check running containers:

```bash
docker compose ps
```

The frontend is configured to run on port `8081` on the host, and the backend runs on port `5000`.

Configure the backend environment variables before starting the containers.

---

## 🧪 Running Backend Tests

From the backend directory:

```bash
npm test
```

The backend uses the native Node.js test runner and Supertest for automated API testing.

---

## 📦 Production Build

To create a production frontend build:

```bash
cd frontend
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## 🌍 Deployment

The application uses separate frontend and backend deployments.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |

**Live Application:**

https://my-journal-app-indol.vercel.app/

**Backend:**

https://myjournalapp-zgdw.onrender.com

Production deployments require the appropriate environment variables, including Better Auth configuration and trusted frontend origins.

---

## 🔮 Future Improvements

- Complete MikroORM and oRPC CRUD verification.
- Complete Better Auth migration verification and automated test coverage.
- Verify authentication and session persistence in production.
- Verify journal synchronization and ownership across offline and online workflows.
- Complete Google OAuth configuration.
- Improve synchronization conflict handling.
- Expand automated frontend and backend testing.
- Implement additional SEO improvements.

---

## 👩‍💻 Author

**Mishree Savani**

Computer Science and Engineering Student

Interested in Full Stack Development and building practical software applications.

### Connect

- GitHub: [ms-tech-tape](https://github.com/ms-tech-tape)
- Project Repository: [MyJournalApp](https://github.com/ms-tech-tape/MyJournalApp)

---

<p align="center">
  Built with ❤️ using React, Node.js, Express, Better Auth, MikroORM, oRPC, and MongoDB.
</p>
