import Journal from "../models/Journal.js";

// CREATE journal entry.
// When clientId is supplied, make creation safe to retry.
export const createJournalService = async (data, userId) => {
  const { clientId, ...journalData } = data;

  // Preserve the existing behavior for normal API requests.
  if (!clientId) {
    return await Journal.create({
      ...journalData,
      user: userId,
    });
  }

  try {
    return await Journal.findOneAndUpdate(
      {
        user: userId,
        clientId,
      },
      {
        $setOnInsert: {
          ...journalData,
          user: userId,
          clientId,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );
  } catch (error) {
    // Handle simultaneous retries that encounter the unique index.
    if (error.code === 11000) {
      const existingJournal = await Journal.findOne({
        user: userId,
        clientId,
      });

      if (existingJournal) {
        return existingJournal;
      }
    }

    throw error;
  }
};

// GET all journal entries belonging to a user.
export const getJournalsService = async (userId) => {
  return await Journal.find({
    user: userId,
  }).sort({
    createdAt: -1,
  });
};

// GET one journal entry belonging to a user.
export const getJournalByIdService = async (journalId, userId) => {
  return await Journal.findOne({
    _id: journalId,
    user: userId,
  });
};

// UPDATE a journal entry belonging to a user.
export const updateJournalService = async (journalId, userId, updates) => {
  return await Journal.findOneAndUpdate(
    {
      _id: journalId,
      user: userId,
    },
    updates,
    {
      new: true,
      runValidators: true,
    }
  );
};

// DELETE journal entry belonging to a user.
export const deleteJournalService = async (journalId, userId) => {
  return await Journal.findOneAndDelete({
    _id: journalId,
    user: userId,
  });
};