
import express from "express";

import {
  createJournal,
  getJournals,
  getJournalById,
  updateJournal,
  deleteJournal,
} from "../controllers/journalController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all journal routes
router.use(authMiddleware);

// Create a journal entry
router.post("/", createJournal);

// Get all journal entries
router.get("/", getJournals);

// Get a single journal entry
router.get("/:id", getJournalById);

// Update a journal entry
router.put("/:id", updateJournal);

// Delete a journal entry
router.delete("/:id", deleteJournal);

export default router;
