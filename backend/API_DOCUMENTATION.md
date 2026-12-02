
# My Journal App — API Documentation

## 1. Overview

My Journal App is a REST API built using Node.js, Express.js, and MongoDB.

- **Production URL:** https://myjournalapp-zgdw.onrender.com
- **Local URL:** http://localhost:5000
- **Format:** JSON
- **Authentication:** JWT Bearer Token

## 2. Available Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/` | Backend status | No |
| GET | `/api/health` | Health check | No |
| POST | `/api/auth/register` | Register user | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/journals` | Create journal | Yes |
| GET | `/api/journals` | Get all journals | Yes |
| GET | `/api/journals/:id` | Get one journal | Yes |
| PUT | `/api/journals/:id` | Update journal | Yes |
| DELETE | `/api/journals/:id` | Delete journal | Yes |

## 3. Authentication

Journal endpoints require a valid JWT.

Include this header in protected requests:

```http
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

The login endpoint returns a token after successful authentication.

## 4. Authentication APIs

### Register User

**POST** `/api/auth/register`

Request body:

```json
{
  "name": "John",
  "email": "john@example.com",
  "password": "password123"
}
```

Success: `201 Created`

Response:

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "USER_ID",
    "name": "John",
    "email": "john@example.com"
  }
}
```

Possible errors:
- `400` — Missing required fields or password shorter than 8 characters.
- `409` — Email already registered.
- `500` — Registration failed.

### Login User

**POST** `/api/auth/login`

Request body:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Success: `200 OK`

Response:

```json
{
  "success": true,
  "message": "Login successful",
  "token": "JWT_TOKEN",
  "data": {
    "id": "USER_ID",
    "name": "John",
    "email": "john@example.com"
  }
}
```

Possible errors:
- `400` — Missing required fields.
- `401` — Invalid email or password.
- `500` — Login failed.

## 5. Journal APIs

All journal endpoints require authentication.

### Create Journal

**POST** `/api/journals`

Request body:

```json
{
  "title": "My First Entry",
  "content": "Today was a wonderful day.",
  "mood": "Happy",
  "date": "2026-12-02",
  "clientId": "offline-entry-001"
}
```

Success: `201 Created`

Response:

```json
{
  "success": true,
  "message": "Journal entry created successfully!",
  "data": {
    "_id": "JOURNAL_ID",
    "title": "My First Entry",
    "content": "Today was a wonderful day.",
    "mood": "Happy",
    "date": "2026-12-02T00:00:00.000Z",
    "user": "USER_ID"
  }
}
```

### Get All Journals

**GET** `/api/journals`

Success: `200 OK`

Returns the authenticated user's journal entries.

Response:

```json
{
  "success": true,
  "count": 1,
  "data": []
}
```

### Get One Journal

**GET** `/api/journals/:id`

Replace `:id` with the journal entry ID.

Success: `200 OK`

Response:

```json
{
  "success": true,
  "data": {}
}
```

Possible errors:
- `400` — Invalid journal ID.
- `404` — Journal entry not found.

### Update Journal

**PUT** `/api/journals/:id`

Request body example:

```json
{
  "title": "Updated Entry",
  "content": "Updated journal content.",
  "mood": "Calm"
}
```

Success: `200 OK`

Possible errors:
- `400` — Invalid or empty update.
- `404` — Journal entry not found.

### Delete Journal

**DELETE** `/api/journals/:id`

Success: `200 OK`

Response:

```json
{
  "success": true,
  "message": "Journal entry deleted successfully!"
}
```

Possible errors:
- `400` — Invalid journal ID.
- `404` — Journal entry not found.

## 6. Journal Data Model

| Field | Type | Description |
|---|---|---|
| title | String | Required journal title |
| content | String | Required journal content |
| mood | String | Defaults to Neutral |
| date | Date | Defaults to current date |
| user | ObjectId | Reference to the owner |
| clientId | String | Optional client-generated ID for offline synchronization; unique per user when supplied |
| createdAt | Date | Creation timestamp |
| updatedAt | Date | Last update timestamp |

## 7. Validation and Error Handling

- Journal title and content must be non-empty strings.
- Journal creation accepts `title`, `content`, `mood`, `date`, and optional `clientId`.
- Journal updates accept `title`, `content`, `mood`, and `date`; `clientId` cannot be changed.
- `clientId`, when supplied, must be a non-empty string of at most 100 characters.
- Journal entries can only be accessed by their owner.
- Invalid JSON returns `400 Bad Request`.
- Unknown routes return `404 Not Found`.
- Unexpected server errors return a generic `500 Internal Server Error`.

## 8. Health and Status APIs

### Backend Status

**GET** `/`

Returns the backend running status.

### Health Check

**GET** `/api/health`

Returns the backend health status without requiring a database connection.

## 9. Testing with Postman

1. Register a user.
2. Log in and copy the returned JWT.
3. Open the Authorization tab for journal requests.
4. Select Bearer Token and paste the JWT.
5. Test journal creation, retrieval, updating, and deletion.

## 10. Technology Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- CORS
- Node.js native test runner
- Supertest
