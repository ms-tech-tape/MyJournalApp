
import { ObjectId } from "mongodb";
import { getMikroORM } from "../config/mikro-orm.js";
import { JournalEntity } from "../entities/Journal.entity.js";

// Convert Better Auth user IDs and journal IDs into MongoDB ObjectIds.
const toObjectId = (id) => {
  if (typeof id !== "string" || !/^[a-fA-F0-9]{24}$/.test(id)) {
    throw new Error("Invalid MongoDB ID.");
  }

  return new ObjectId(id);
};

// Convert MikroORM entities into a predictable API response.
const serializeJournal = (journal) => ({
  _id: journal._id.toString(),
  id: journal._id.toString(),
  title: journal.title,
  content: journal.content,
  mood: journal.mood,
  date: journal.date,
  ...(journal.clientId !== undefined
    ? { clientId: journal.clientId }
    : {}),
  user: journal.user.toString(),
  createdAt: journal.createdAt,
  updatedAt: journal.updatedAt,
});

// CREATE journal entry.
// clientId makes offline creation safe to retry.
export const createJournalService = async (data, userId) => {
  const orm = await getMikroORM();
  const em = orm.em.fork();

  const userObjectId = toObjectId(userId);
  const { clientId, ...journalData } = data;

  // Return an existing entry when the same offline request is retried.
  if (clientId) {
    const existingJournal = await em.findOne(JournalEntity, {
      user: userObjectId,
      clientId,
    });

    if (existingJournal) {
      return serializeJournal(existingJournal);
    }
  }

  const now = new Date();

  const journal = em.create(JournalEntity, {
    ...journalData,
    _id: new ObjectId(),
    user: userObjectId,
    mood: journalData.mood || "Neutral",
    date: journalData.date ? new Date(journalData.date) : now,
    ...(clientId ? { clientId } : {}),
    createdAt: now,
    updatedAt: now,
  });

  try {
    await em.persistAndFlush(journal);
    return serializeJournal(journal);
  } catch (error) {
    // Handle simultaneous offline retries using the existing unique index.
    if (error.code === 11000 && clientId) {
      const retryEm = orm.em.fork();

      const existingJournal = await retryEm.findOne(JournalEntity, {
        user: userObjectId,
        clientId,
      });

      if (existingJournal) {
        return serializeJournal(existingJournal);
      }
    }

    throw error;
  }
};

// GET all journal entries belonging to a user.
export const getJournalsService = async (userId) => {
  const orm = await getMikroORM();
  const em = orm.em.fork();

  const journals = await em.find(
    JournalEntity,
    { user: toObjectId(userId) },
    { orderBy: { createdAt: "DESC" } }
  );

  return journals.map(serializeJournal);
};

// GET one journal entry belonging to a user.
export const getJournalByIdService = async (journalId, userId) => {
  const orm = await getMikroORM();
  const em = orm.em.fork();

  const journal = await em.findOne(JournalEntity, {
    _id: toObjectId(journalId),
    user: toObjectId(userId),
  });

  return journal ? serializeJournal(journal) : null;
};

// UPDATE a journal entry belonging to a user.
export const updateJournalService = async (journalId, userId, updates) => {
  const orm = await getMikroORM();
  const em = orm.em.fork();

  const journal = await em.findOne(JournalEntity, {
    _id: toObjectId(journalId),
    user: toObjectId(userId),
  });

  if (!journal) return null;

  em.assign(journal, {
    ...updates,
    updatedAt: new Date(),
  });

  await em.flush();

  return serializeJournal(journal);
};

// DELETE journal entry belonging to a user.
export const deleteJournalService = async (journalId, userId) => {
  const orm = await getMikroORM();
  const em = orm.em.fork();

  const journal = await em.findOne(JournalEntity, {
    _id: toObjectId(journalId),
    user: toObjectId(userId),
  });

  if (!journal) return null;

  const deletedJournal = serializeJournal(journal);

  await em.removeAndFlush(journal);

  return deletedJournal;
};
