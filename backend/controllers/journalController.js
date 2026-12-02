
import {
  createJournalService,
  getJournalsService,
  getJournalByIdService,
  updateJournalService,
  deleteJournalService,
} from "../services/journalService.js";

const allowedFields = ["title", "content", "mood", "date", "clientId"];

// Validate journal request data.
const validateJournalData = (body, isUpdate = false) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Invalid request body";
  }

  const fields = Object.keys(body);

  if (fields.some((field) => !allowedFields.includes(field))) {
    return "Request contains unsupported fields";
  }

  if (isUpdate && fields.length === 0) {
    return "Please provide at least one field to update";
  }

  // Client ID can only be supplied during creation.
  if (isUpdate && "clientId" in body) {
    return "Client ID cannot be changed after creation";
  }

  if (!isUpdate && (!("title" in body) || !("content" in body))) {
    return "Title and content are required";
  }

  for (const field of ["title", "content"]) {
    if (field in body) {
      if (typeof body[field] !== "string" || !body[field].trim()) {
        return `${field} must be a non-empty string`;
      }
    }
  }

  if ("mood" in body && typeof body.mood !== "string") {
    return "Mood must be a string";
  }

  // Validate optional offline synchronization ID.
  if ("clientId" in body) {
    if (
      typeof body.clientId !== "string" ||
      !body.clientId.trim() ||
      body.clientId.trim().length > 100
    ) {
      return "Client ID must be a non-empty string of at most 100 characters";
    }
  }

  if ("date" in body) {
    const date = new Date(body.date);

    if (
      body.date === null ||
      body.date === "" ||
      !Number.isFinite(date.getTime())
    ) {
      return "Please provide a valid date";
    }
  }

  return null;
};

// CREATE journal entry.
export const createJournal = async (req, res) => {
  const validationError = validateJournalData(req.body);

  if (validationError) {
    return res.status(400).json({
      success: false,
      message: validationError,
    });
  }

  try {
    const { title, content, mood, date, clientId } = req.body;

    const journal = await createJournalService(
      {
        title: title.trim(),
        content: content.trim(),
        ...(mood !== undefined && { mood }),
        ...(date !== undefined && { date }),
        ...(clientId !== undefined && {
          clientId: clientId.trim(),
        }),
      },
      req.user.userId
    );

    return res.status(201).json({
      success: true,
      message: "Journal entry created successfully!",
      data: journal,
    });
  } catch (error) {
    console.error("Create journal error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create journal entry",
    });
  }
};

// GET all journal entries belonging to logged-in user.
export const getJournals = async (req, res) => {
  try {
    const journals = await getJournalsService(req.user.userId);

    return res.status(200).json({
      success: true,
      count: journals.length,
      data: journals,
    });
  } catch (error) {
    console.error("Get journals error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve journal entries",
    });
  }
};

// GET single journal entry belonging to logged-in user.
export const getJournalById = async (req, res) => {
  try {
    const journal = await getJournalByIdService(
      req.params.id,
      req.user.userId
    );

    if (!journal) {
      return res.status(404).json({
        success: false,
        message: "Journal entry not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: journal,
    });
  } catch (error) {
    console.error("Get journal error:", error.message);

    return res.status(400).json({
      success: false,
      message: "Invalid journal ID",
    });
  }
};

// UPDATE journal entry belonging to logged-in user.
export const updateJournal = async (req, res) => {
  const validationError = validateJournalData(req.body, true);

  if (validationError) {
    return res.status(400).json({
      success: false,
      message: validationError,
    });
  }

  try {
    const updates = { ...req.body };

    if (updates.title !== undefined) {
      updates.title = updates.title.trim();
    }

    if (updates.content !== undefined) {
      updates.content = updates.content.trim();
    }

    const journal = await updateJournalService(
      req.params.id,
      req.user.userId,
      updates
    );

    if (!journal) {
      return res.status(404).json({
        success: false,
        message: "Journal entry not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Journal entry updated successfully!",
      data: journal,
    });
  } catch (error) {
    console.error("Update journal error:", error.message);

    return res.status(400).json({
      success: false,
      message: "Unable to update journal entry. Check your input.",
    });
  }
};

// DELETE journal entry belonging to logged-in user.
export const deleteJournal = async (req, res) => {
  try {
    const journal = await deleteJournalService(
      req.params.id,
      req.user.userId
    );

    if (!journal) {
      return res.status(404).json({
        success: false,
        message: "Journal entry not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Journal entry deleted successfully!",
    });
  } catch (error) {
    console.error("Delete journal error:", error.message);

    return res.status(400).json({
      success: false,
      message: "Invalid journal ID",
    });
  }
};
