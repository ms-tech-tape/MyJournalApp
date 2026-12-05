
const swaggerSpec = {
  openapi: "3.0.0",

  info: {
    title: "My Journal App API",
    version: "1.0.0",
    description:
      "API documentation for My Journal App, including authentication and journal management.",
  },

  servers: [
    {
      url: "http://localhost:5000",
      description: "Local development server",
    },
    {
      url: "https://myjournalapp-zgdw.onrender.com",
      description: "Production server",
    },
  ],

  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Enter your JWT token",
      },
    },

    schemas: {
      UserRegistration: {
        type: "object",
        required: ["name", "email", "password"],
        properties: {
          name: { type: "string", example: "John" },
          email: { type: "string", example: "john@example.com" },
          password: { type: "string", minLength: 8, example: "password123" },
        },
      },

      UserLogin: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", example: "john@example.com" },
          password: { type: "string", example: "password123" },
        },
      },

      // Journal creation schema.
      JournalInput: {
        type: "object",
        required: ["title", "content"],
        properties: {
          title: { type: "string", example: "My First Entry" },
          content: {
            type: "string",
            example: "Today was a wonderful day.",
          },
          mood: { type: "string", example: "Happy" },
          date: {
            type: "string",
            format: "date",
            example: "2026-12-02",
          },
          clientId: {
            type: "string",
            maxLength: 100,
            description:
              "Optional unique client-generated ID used for safe offline synchronization. Only accepted during creation.",
            example: "offline-entry-001",
          },
        },
      },

      // Journal update schema.
      // clientId is intentionally excluded because it cannot be changed.
      JournalUpdate: {
        type: "object",
        minProperties: 1,
        properties: {
          title: { type: "string", example: "Updated Entry" },
          content: {
            type: "string",
            example: "Updated journal content.",
          },
          mood: { type: "string", example: "Calm" },
          date: {
            type: "string",
            format: "date",
            example: "2026-12-03",
          },
        },
      },
    },
  },

  paths: {
    "/": {
      get: {
        summary: "Check backend status",
        responses: {
          200: { description: "Backend is running" },
        },
      },
    },

        // Health monitoring endpoints
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Check overall application health",
        description:
          "Checks whether the backend is running and MongoDB is connected.",
        responses: {
          200: {
            description: "Backend and database are healthy",
          },
          503: {
            description: "Database is unavailable",
          },
        },
      },
    },

    "/api/health/live": {
      get: {
        tags: ["Health"],
        summary: "Check backend liveness",
        description:
          "Checks whether the backend process is running. Does not depend on MongoDB.",
        responses: {
          200: {
            description: "Backend process is alive",
          },
        },
      },
    },

    "/api/health/ready": {
      get: {
        tags: ["Health"],
        summary: "Check application readiness",
        description:
          "Checks whether the application is ready to handle requests by verifying MongoDB connectivity.",
        responses: {
          200: {
            description: "Application is ready",
          },
          503: {
            description: "Application is not ready",
          },
        },
      },
    },

    "/api/health/database": {
      get: {
        tags: ["Health"],
        summary: "Check database connectivity",
        description:
          "Checks MongoDB connectivity using a database ping.",
        responses: {
          200: {
            description: "MongoDB is connected and responding",
          },
          503: {
            description: "MongoDB is unavailable",
          },
        },
      },
    },

    "/api/auth/register": {
      post: {
        tags: ["Authentication"],
        summary: "Register a new user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UserRegistration" },
            },
          },
        },
        responses: {
          201: { description: "User registered successfully" },
          400: { description: "Invalid registration details" },
          409: { description: "Email already registered" },
          500: { description: "Registration failed" },
        },
      },
    },

    "/api/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Log in an existing user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UserLogin" },
            },
          },
        },
        responses: {
          200: { description: "Login successful; returns JWT" },
          400: { description: "Missing required fields" },
          401: { description: "Invalid email or password" },
          500: { description: "Login failed" },
        },
      },
    },

    "/api/journals": {
      post: {
        tags: ["Journals"],
        summary: "Create a journal entry",
        description:
          "Creates a journal entry. An optional clientId makes offline synchronization retries safe.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/JournalInput" },
            },
          },
        },
        responses: {
          201: { description: "Journal entry created" },
          400: { description: "Invalid journal data" },
          401: { description: "Authentication required" },
          500: { description: "Server error" },
        },
      },

      get: {
        tags: ["Journals"],
        summary: "Get all journal entries for the logged-in user",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Journal entries retrieved" },
          401: { description: "Authentication required" },
        },
      },
    },

    "/api/journals/{id}": {
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: { type: "string" },
          description: "Journal entry ID",
        },
      ],

      get: {
        tags: ["Journals"],
        summary: "Get one journal entry",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Journal entry retrieved" },
          400: { description: "Invalid journal ID" },
          401: { description: "Authentication required" },
          404: { description: "Journal entry not found" },
        },
      },

      put: {
        tags: ["Journals"],
        summary: "Update a journal entry",
        description:
          "Updates an existing journal entry. The clientId cannot be changed.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/JournalUpdate" },
            },
          },
        },
        responses: {
          200: { description: "Journal entry updated" },
          400: { description: "Invalid update data" },
          401: { description: "Authentication required" },
          404: { description: "Journal entry not found" },
        },
      },

      delete: {
        tags: ["Journals"],
        summary: "Delete a journal entry",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Journal entry deleted" },
          400: { description: "Invalid journal ID" },
          401: { description: "Authentication required" },
          404: { description: "Journal entry not found" },
        },
      },
    },
  },
};

export default swaggerSpec;
