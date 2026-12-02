# 📔 My Journal App

A personal journaling web application built with React, Node.js, Express, and MongoDB. Create an account, securely manage journal entries, record your mood, and access your journal through a responsive web interface.

<p align="center">
  <a href="https://my-journal-app-indol.vercel.app/">
    <strong>🌐 Live Demo</strong>
  </a>
  &nbsp; | &nbsp;
  <a href="https://myjournalapp-zgdw.onrender.com/api-docs">
    <strong>📚 API Documentation</strong>
  </a>
</p>

---

## ✨ Features

### Journal Management
- Create personal journal entries.
- View and search journal entries.
- Edit existing entries.
- Delete entries.
- Record a mood with each journal entry.
- Store journal entries with dates.

### Authentication and Security
- User registration and login.
- JWT-based authentication.
- Password hashing with bcryptjs.
- Protected journal API endpoints.
- User-specific journal access.
- Security middleware with Helmet.
- API rate limiting and centralized error handling.

### Progressive Web App (PWA)
- Installable web application.
- Web app manifest and application icons.
- Service worker for application-shell caching.
- Local journal-entry caching using IndexedDB and Dexie.
- Account-specific local data separation.

> **Offline development status:** The PWA shell and local caching foundation are implemented. Full offline create, edit, delete, and automatic synchronization are still in development.

### API Documentation and Testing
- RESTful API architecture.
- Swagger UI documentation.
- OpenAPI JSON specification.
- Automated backend tests using Node.js and Supertest.

---

## 🛠️ Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, JavaScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS 4, CSS |
| Icons | Lucide React |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Security | Helmet, CORS, express-rate-limit |
| Offline Storage | IndexedDB, Dexie |
| PWA | vite-plugin-pwa, Workbox |
| API Documentation | Swagger UI, OpenAPI |
| Testing | Node.js Test Runner, Supertest |
| Version Control | Git, GitHub |
| Deployment | Vercel, Render |

---

## 🏗️ Project Architecture

```text
MyJournalApp/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── journalController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   └── Journal.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── journalRoutes.js
│   ├── services/
│   │   ├── authService.js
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
│   │   ├── assets/
│   │   ├── db/
│   │   │   └── journalDatabase.js
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── Auth.jsx
│   │   ├── main.jsx
│   │   └── ...
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

Install the following:

- [Node.js](https://nodejs.org/)
- npm (included with Node.js)
- [MongoDB Atlas](https://www.mongodb.com/products/platform/atlas) account or a local MongoDB instance
- [Git](https://git-scm.com/)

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
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=your_token_expiry
FRONTEND_URL=http://localhost:5173
```

Replace the example values with your own configuration. Never commit your `.env` file or expose your database credentials or JWT secret.

### 4. Start the backend

From the `backend` directory:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd MyJournalApp/frontend
npm install
```

### 6. Configure frontend environment variables

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000
```

This variable tells the frontend where to send API requests.

### 7. Start the frontend

From the `frontend` directory:

```bash
npm run dev
```

Open the local Vite URL displayed in your terminal, normally:

```text
http://localhost:5173
```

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
| POST | `/api/auth/register` | Register a user | No |
| POST | `/api/auth/login` | Login a user | No |
| POST | `/api/journals` | Create a journal entry | Yes |
| GET | `/api/journals` | Get all journal entries | Yes |
| GET | `/api/journals/:id` | Get one journal entry | Yes |
| PUT | `/api/journals/:id` | Update a journal entry | Yes |
| DELETE | `/api/journals/:id` | Delete a journal entry | Yes |

### Authentication

Protected journal endpoints require a JWT Bearer Token.

Include the following HTTP header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

The login endpoint returns a JWT after successful authentication.

For detailed request bodies, response examples, validation rules, and error codes, see [`backend/API_DOCUMENTATION.md`](backend/API_DOCUMENTATION.md).

---

## 🧪 Running Backend Tests

From the backend directory:

```bash
npm test
```

The project uses the native Node.js test runner and Supertest for backend API testing.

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

The project uses separate frontend and backend deployments.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |

**Live Application:**
https://my-journal-app-indol.vercel.app/

**Backend:**
https://myjournalapp-zgdw.onrender.com

---

## 🔐 Environment Variables

The application uses environment variables to configure database access, authentication, frontend connectivity, and API requests.

| Variable | Location | Purpose |
|---|---|---|
| `PORT` | Backend | Backend server port |
| `MONGODB_URI` | Backend | MongoDB connection string |
| `JWT_SECRET` | Backend | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | Backend | JWT expiration configuration |
| `FRONTEND_URL` | Backend | Allowed frontend origin |
| `VITE_API_URL` | Frontend | Backend API base URL |

**Important:** Keep all secrets private. Do not upload `.env` files, database credentials, or authentication secrets to GitHub.

---

## 🛣️ Future Improvements

- Complete offline journal creation, editing, and deletion.
- Implement automatic synchronization when connectivity returns.
- Improve synchronization conflict handling.
- Complete offline experience testing.
- Integrate Better Auth.
- Add Docker and Docker Compose support.
- Expand automated test coverage.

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
  Built with ❤️ using React, Node.js, Express, and MongoDB.
</p>
