import { test, mock } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import request from "supertest";

process.env.JWT_SECRET = "myjournal-automated-test-secret";

const testUserId = "test-user-123";
const testJournalId = "test-journal-123";

const token = jwt.sign(
  { userId: testUserId },
  process.env.JWT_SECRET,
  { expiresIn: "1h" }
);

const authorization = `Bearer ${token}`;

const sampleJournal = {
  _id: testJournalId,
  title: "My Test Journal",
  content: "Today was a wonderful day.",
  mood: "Happy",
  user: testUserId,
};

// Mock database connection.
mock.module(new URL("../config/db.js", import.meta.url), {
  exports: {
    default: async () => ({}),
  },
});

// Mock Journal model.
const Journal = {
  create: async () => sampleJournal,
  find: () => ({
    sort: async () => [sampleJournal],
  }),
  findOne: async () => sampleJournal,
  findOneAndUpdate: async () => sampleJournal,
  findOneAndDelete: async () => sampleJournal,
};

mock.module(new URL("../models/Journal.js", import.meta.url), {
  exports: {
    default: Journal,
  },
});

const { default: app } = await import("../app.js");

// TEST 1: Reject requests without authentication.
test("GET /api/journals should reject missing token", async () => {
  const response = await request(app).get("/api/journals");

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

// TEST 2: Reject invalid JWT.
test("GET /api/journals should reject invalid token", async () => {
  const response = await request(app)
    .get("/api/journals")
    .set("Authorization", "Bearer invalid-token");

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

// TEST 3: Create journal entry.
test("POST /api/journals should create a journal entry", async () => {
  let savedData;

  Journal.create = async (data) => {
    savedData = data;
    return sampleJournal;
  };

  const response = await request(app)
    .post("/api/journals")
    .set("Authorization", authorization)
    .send({
      title: "My Test Journal",
      content: "Today was a wonderful day.",
      mood: "Happy",
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.title, "My Test Journal");
  assert.equal(savedData.user, testUserId);
});


// TEST 3A: Create journal entry with an offline client ID.
test("POST /api/journals should accept a valid clientId", async () => {
  let query;
  let update;
  let options;

  Journal.findOneAndUpdate = async (filter, data, settings) => {
    query = filter;
    update = data;
    options = settings;

    return {
      ...sampleJournal,
      clientId: "offline-entry-001",
    };
  };

  const response = await request(app)
    .post("/api/journals")
    .set("Authorization", authorization)
    .send({
      title: "Offline Journal",
      content: "Created while offline.",
      mood: "Happy",
      clientId: "offline-entry-001",
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(query.user, testUserId);
  assert.equal(query.clientId, "offline-entry-001");
  assert.equal(
    update.$setOnInsert.clientId,
    "offline-entry-001"
  );
  assert.equal(options.upsert, true);
  assert.equal(options.new, true);
});

// TEST 3B: Reject an invalid client ID.
test("POST /api/journals should reject an empty clientId", async () => {
  const response = await request(app)
    .post("/api/journals")
    .set("Authorization", authorization)
    .send({
      title: "Offline Journal",
      content: "Test content.",
      clientId: "   ",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

// TEST 3C: Reject client ID changes during updates.
test("PUT /api/journals/:id should reject clientId changes", async () => {
  const response = await request(app)
    .put(`/api/journals/${testJournalId}`)
    .set("Authorization", authorization)
    .send({
      clientId: "changed-client-id",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
  assert.equal(
    response.body.message,
    "Client ID cannot be changed after creation"
  );
});

// TEST 4: Get all journal entries.
test("GET /api/journals should return user journal entries", async () => {
  let query;

  Journal.find = (filter) => {
    query = filter;

    return {
      sort: async () => [sampleJournal],
    };
  };

  const response = await request(app)
    .get("/api/journals")
    .set("Authorization", authorization);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.count, 1);
  assert.equal(response.body.data[0].title, "My Test Journal");
  assert.equal(query.user, testUserId);
});

// TEST 5: Get a single journal entry.
test("GET /api/journals/:id should return the requested entry", async () => {
  let query;

  Journal.findOne = async (filter) => {
    query = filter;
    return sampleJournal;
  };

  const response = await request(app)
    .get(`/api/journals/${testJournalId}`)
    .set("Authorization", authorization);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data._id, testJournalId);
  assert.equal(query.user, testUserId);
});

// TEST 6: Prevent access to another user's journal.
test("GET /api/journals/:id should reject entries not owned by user", async () => {
  Journal.findOne = async () => null;

  const response = await request(app)
    .get(`/api/journals/${testJournalId}`)
    .set("Authorization", authorization);

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
});

// TEST 7: Update a journal entry.
test("PUT /api/journals/:id should update a journal entry", async () => {
  let query;
  let updates;

  Journal.findOneAndUpdate = async (filter, data, options) => {
    query = filter;
    updates = { data, options };
    return { ...sampleJournal, title: data.title };
  };

  const response = await request(app)
    .put(`/api/journals/${testJournalId}`)
    .set("Authorization", authorization)
    .send({
      title: "Updated Journal Title",
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.title, "Updated Journal Title");
  assert.equal(query.user, testUserId);
  assert.equal(updates.options.new, true);
  assert.equal(updates.options.runValidators, true);
});

// TEST 8: Delete a journal entry.
test("DELETE /api/journals/:id should delete a journal entry", async () => {
  let query;

  Journal.findOneAndDelete = async (filter) => {
    query = filter;
    return sampleJournal;
  };

  const response = await request(app)
    .delete(`/api/journals/${testJournalId}`)
    .set("Authorization", authorization);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(query.user, testUserId);
});

// TEST 9: Prevent updating another user's journal.
test("PUT /api/journals/:id should reject entries not owned by user", async () => {
  Journal.findOneAndUpdate = async () => null;

  const response = await request(app)
    .put(`/api/journals/${testJournalId}`)
    .set("Authorization", authorization)
    .send({
      title: "Unauthorized update",
    });

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
});

// TEST 10: Prevent deleting another user's journal.
test("DELETE /api/journals/:id should reject entries not owned by user", async () => {
  Journal.findOneAndDelete = async () => null;

  const response = await request(app)
    .delete(`/api/journals/${testJournalId}`)
    .set("Authorization", authorization);

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
});

// TEST 11: Reject invalid journal ID when retrieving an entry.
test("GET /api/journals/:id should reject invalid journal ID", async () => {
  Journal.findOne = async () => {
    throw new Error("Invalid ObjectId");
  };

  const response = await request(app)
    .get("/api/journals/invalid-id")
    .set("Authorization", authorization);

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Invalid journal ID");
});

// TEST 12: Reject journal creation without title.
test("POST /api/journals should reject missing title", async () => {
  const response = await request(app)
    .post("/api/journals")
    .set("Authorization", authorization)
    .send({
      content: "Test content",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

// TEST 13: Reject journal creation without content.
test("POST /api/journals should reject missing content", async () => {
  const response = await request(app)
    .post("/api/journals")
    .set("Authorization", authorization)
    .send({
      title: "Test title",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

// TEST 14: Reject blank title and content.
test("POST /api/journals should reject blank title and content", async () => {
  const response = await request(app)
    .post("/api/journals")
    .set("Authorization", authorization)
    .send({
      title: "   ",
      content: "   ",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

// TEST 15: Reject unsupported fields.
test("POST /api/journals should reject unsupported fields", async () => {
  const response = await request(app)
    .post("/api/journals")
    .set("Authorization", authorization)
    .send({
      title: "Test title",
      content: "Test content",
      admin: true,
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

// TEST 16: Reject empty updates.
test("PUT /api/journals/:id should reject empty updates", async () => {
  const response = await request(app)
    .put(`/api/journals/${testJournalId}`)
    .set("Authorization", authorization)
    .send({});

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

// TEST 17: Reject invalid date.
test("POST /api/journals should reject invalid date", async () => {
  const response = await request(app)
    .post("/api/journals")
    .set("Authorization", authorization)
    .send({
      title: "Test title",
      content: "Test content",
      date: "not-a-valid-date",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});