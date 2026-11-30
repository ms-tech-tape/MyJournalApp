
import Journal from "../models/Journal.js";

// CREATE journal entry
export const createJournal = async (req, res) => {
  try {
    const { title, content, mood, date } = req.body;

    const journal = await Journal.create({
      title,
      content,
      mood,
      date,
      user: req.user.userId,
    });

    return res.status(201).json({
      success: true,
      message: "Journal entry created successfully!",
      data: journal,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET all journal entries belonging to logged-in user
export const getJournals = async (req, res) => {
  try {
    const journals = await Journal.find({
      user: req.user.userId,
    }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: journals.length,
      data: journals,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET single journal entry belonging to logged-in user
export const getJournalById = async (req, res) => {
  try {
    const journal = await Journal.findOne({
      _id: req.params.id,
      user: req.user.userId,
    });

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
    return res.status(400).json({
      success: false,
      message: "Invalid journal ID",
    });
  }
};

// UPDATE journal entry belonging to logged-in user
export const updateJournal = async (req, res) => {
  try {
    const { title, content, mood, date } = req.body;

    const updates = {};

    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (mood !== undefined) updates.mood = mood;
    if (date !== undefined) updates.date = date;

    const journal = await Journal.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.userId,
      },
      updates,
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

    return res.status(200).json({
      success: true,
      message: "Journal entry updated successfully!",
      data: journal,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE journal entry belonging to logged-in user
export const deleteJournal = async (req, res) => {
  try {
    const journal = await Journal.findOneAndDelete({
      _id: req.params.id,
      user: req.user.userId,
    });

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
    return res.status(400).json({
      success: false,
      message: "Invalid journal ID",
    });
  }
};
