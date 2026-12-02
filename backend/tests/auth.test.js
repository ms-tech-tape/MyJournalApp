import { test, mock } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Test-only JWT secret. Never use this in production.
process.env.JWT_SECRET = "myjournal-automated-test-secret";

// Mock User model.
const User = {
  findOne: async () => null,
  create: async () => ({}),
};

// Mock database connection.
mock.module(new URL("../config/db.js", import.meta.url), {
  exports: {
    default: async () => ({}),
  },
});

// Mock User model before importing the application.
mock.module(new URL("../models/User.js", import.meta.url), {
  exports: {
    default: User,
  },
});

const { default: app } = await import("../app.js");

// TEST 1: Registration with missing fields.
test("POST /api/auth/register should reject missing fields", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({});

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

// TEST 2: Successful registration.
test("POST /api/auth/register should register a new user", async () => {
  let savedUser;

  User.findOne = async () => null;

  User.create = async (userData) => {
    savedUser = userData;

    return {
      _id: "test-user-123",
      name: userData.name,
      email: userData.email,
    };
  };

  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test User",
      email: "TEST@EXAMPLE.COM",
      password: "password123",
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.email, "test@example.com");

  assert.notEqual(savedUser.password, "password123");

  assert.equal(
    await bcrypt.compare("password123", savedUser.password),
    true
  );
});

// TEST 3: Duplicate email registration.
test("POST /api/auth/register should reject duplicate email", async () => {
  User.findOne = async () => ({
    email: "test@example.com",
  });

  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
    });

  assert.equal(response.status, 409);
  assert.equal(response.body.success, false);
});

// TEST 4: Login with missing fields.
test("POST /api/auth/login should reject missing fields", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({});

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

// TEST 5: Successful login.
test("POST /api/auth/login should return a valid JWT", async () => {
  const hashedPassword = await bcrypt.hash("password123", 10);

  User.findOne = async () => ({
    _id: "test-user-123",
    name: "Test User",
    email: "test@example.com",
    password: hashedPassword,
  });

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "TEST@EXAMPLE.COM",
      password: "password123",
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);

  const decoded = jwt.verify(
    response.body.token,
    process.env.JWT_SECRET
  );

  assert.equal(decoded.userId, "test-user-123");
});

// TEST 6: Incorrect password.
test("POST /api/auth/login should reject incorrect password", async () => {
  const hashedPassword = await bcrypt.hash("password123", 10);

  User.findOne = async () => ({
    _id: "test-user-123",
    name: "Test User",
    email: "test@example.com",
    password: hashedPassword,
  });

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "test@example.com",
      password: "wrongpassword",
    });

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});


// TEST 7: Reject invalid email during registration.
test("POST /api/auth/register should reject invalid email", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test User",
      email: "invalid-email",
      password: "password123",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

// TEST 8: Reject non-string name.
test("POST /api/auth/register should reject non-string name", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: 123,
      email: "test@example.com",
      password: "password123",
    });

  assert.equal(response.status, 400);
});

// TEST 9: Reject whitespace-only name.
test("POST /api/auth/register should reject blank name", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "   ",
      email: "test@example.com",
      password: "password123",
    });

  assert.equal(response.status, 400);
});

// TEST 10: Reject short password.
test("POST /api/auth/register should reject short password", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test User",
      email: "test@example.com",
      password: "123",
    });

  assert.equal(response.status, 400);
});

// TEST 11: Reject non-string email during login.
test("POST /api/auth/login should reject non-string email", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: 123,
      password: "password123",
    });

  assert.equal(response.status, 400);
});

// TEST 12: Reject non-string password during login.
test("POST /api/auth/login should reject non-string password", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "test@example.com",
      password: 12345678,
    });

  assert.equal(response.status, 400);
});
