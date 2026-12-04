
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
- Create, view, edit, and delete journal entries.
- User-specific journal ownership and access protection.
- Record moods with journal entries.
- Search and manage journal entries.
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
| Database | MongoDB, Mongoose |
| Authentication | Better Auth |
| Database Adapter | Better Auth MongoDB Adapter |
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
│   │   └── db.js
│   ├── controllers/
│   │   └── journalController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   └── Journal.js
│   ├── routes/
│   │   └── journalRoutes.js
│   ├── services/
│   │   └── journalService.js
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
│   ├── src/
│   │   ├── db/
│   │   │   └── journalDatabase.js
│   │   ├── auth-client.js
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── Auth.jsx
│   │   └── main.jsx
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
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (optional, for containerized setup)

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

The backend runs at:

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

This variable tells the frontend where to send API requests.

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
- Protected journal routes validate the user's active session.

**Frontend:**
- Better Auth React client is configured in `frontend/src/auth-client.js`.
- `authClient.useSession()` manages the current authentication session.
- Authentication requests use the Better Auth client SDK.
- API requests include credentials for cookie-based sessions.

The application no longer relies on manually generated JWT Bearer tokens or frontend local-storage authentication tokens.

---

## 📚 API Documentation

The backend provides REST APIs for authentication and journal management.

**Production API documentation:**

https://myjournalapp-zgdw.onrender.com/api-docs

**OpenAPI JSON specification:**

https://myjournalapp-zgdw.onrender.com/api-docs.json

**Backend health check:**

https://myjournalapp-zgdw.onrender.com/api/health

### API Endpoints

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

Better Auth manages authentication endpoints. The previous custom `/api/auth/register` and `/api/auth/login` endpoints are no longer used.

For detailed journal request bodies, response examples, validation rules, and error codes, see:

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

To stop the containers:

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

- Complete Better Auth migration verification and automated test coverage.
- Verify authentication and session persistence in production.
- Verify journal synchronization and ownership across offline and online workflows.
- Complete Google OAuth configuration.
- Improve synchronization conflict handling.
- Expand automated frontend and backend testing.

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
  Built with ❤️ using React, Node.js, Express, Better Auth, and MongoDB.
</p>
