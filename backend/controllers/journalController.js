
import Journal from "../models/Journal.js";

// CREATE journal entry
export const createJournal = async (req, res) => {
  try {
    const { title, content, mood } = req.body;

    const journal = await Journal.create({
      title,
      content,
      mood,
    });

    res.status(201).json({
      success: true,
      message: "Journal entry created successfully!",
      data: journal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET all journal entries
export const getJournals = async (req, res) => {
  try {
    const journals = await Journal.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: journals.length,
      data: journals,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET single journal entry
export const getJournalById = async (req, res) => {
  try {
    const journal = await Journal.findById(req.params.id);

    if (!journal) {
      return res.status(404).json({
        success: false,
        message: "Journal entry not found",
      });
    }

    res.status(200).json({
      success: true,
      data: journal,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid journal ID",
    });
  }
};

// UPDATE journal entry
export const updateJournal = async (req, res) => {
  try {
    const journal = await Journal.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!journal) {
      return res.status(404).json({
        success: false,
        message: "Journal entry not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Journal entry updated successfully!",
      data: journal,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE journal entry
export const deleteJournal = async (req, res) => {
  try {
    const journal = await Journal.findByIdAndDelete(req.params.id);

    if (!journal) {
      return res.status(404).json({
        success: false,
        message: "Journal entry not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Journal entry deleted successfully!",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid journal ID",
    });
  }
};
