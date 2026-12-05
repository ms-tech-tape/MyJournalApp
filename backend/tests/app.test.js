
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

// TEST 2: Backend liveness check.
test("GET /api/health/live should confirm backend is alive", async () => {
  const response = await request(app).get("/api/health/live");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.status, "Alive");
  assert.equal(
    response.body.message,
    "My Journal App backend is running."
  );
});

// TEST 3: Overall health should report database unavailable.
test("GET /api/health should report unhealthy when database is unavailable", async () => {
  const response = await request(app).get("/api/health");

  assert.equal(response.status, 503);
  assert.equal(response.body.success, false);
  assert.equal(response.body.status, "Unhealthy");
  assert.equal(response.body.services.backend, "Running");
  assert.equal(response.body.services.database, "Unavailable");
});

// TEST 4: Readiness should report database unavailable.
test("GET /api/health/ready should report not ready when database is unavailable", async () => {
  const response = await request(app).get("/api/health/ready");

  assert.equal(response.status, 503);
  assert.equal(response.body.success, false);
  assert.equal(response.body.status, "Unhealthy");
  assert.equal(response.body.database, "Disconnected or unavailable");
});

// TEST 5: Database health should report unavailable.
test("GET /api/health/database should report database unavailable", async () => {
  const response = await request(app).get("/api/health/database");

  assert.equal(response.status, 503);
  assert.equal(response.body.success, false);
  assert.equal(response.body.status, "Unhealthy");
  assert.equal(response.body.database, "Disconnected or unavailable");
});

// TEST 3: Malformed JSON should return a clean error
test("POST /api/auth/login should reject malformed JSON", async () => {
  const response = await request(app)
    .post("/api/not-a-real-route")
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
