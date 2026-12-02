
import { test, mock } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

// Mock MongoDB connection before importing the Express app.
mock.module(new URL("../config/db.js", import.meta.url), {
  exports: {
    default: async () => ({}),
  },
});

const { default: app } = await import("../app.js");

// TEST 1: Backend root route
test("GET / should return the backend root message", async () => {
  const response = await request(app).get("/");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(
    response.body.message,
    "My Journal App Backend is running!"
  );
});

// TEST 2: Health check route
test("GET /api/health should return a healthy status", async () => {
  const response = await request(app).get("/api/health");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.status, "Healthy");
  assert.equal(
    response.body.message,
    "Backend is working correctly!"
  );
});

// TEST 3: Malformed JSON should return a clean error
test("POST /api/auth/login should reject malformed JSON", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .set("Content-Type", "application/json")
    .send('{"email":');

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
  assert.equal(
    response.body.message,
    "Invalid JSON request body"
  );
});

// TEST 4: Unknown routes should return 404
test("GET /api/not-a-real-route should return 404", async () => {
  const response = await request(app).get("/api/not-a-real-route");

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.equal(
    response.body.message,
    "Route not found: GET /api/not-a-real-route"
  );
});
