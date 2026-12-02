import Dexie from "dexie";

const journalDatabase = new Dexie("MyJournalDatabase");

journalDatabase.version(1).stores({
  journalEntries: "id, userId, serverId, syncStatus, updatedAt, [userId+syncStatus], [userId+serverId]",
});

export async function getLocalEntries(userId) {
  if (!userId) return [];

  return journalDatabase.journalEntries
    .where("userId")
    .equals(String(userId))
    .toArray();
}

export async function saveLocalEntry(entry) {
  if (!entry?.id || !entry?.userId) {
    throw new Error("A local entry ID and user ID are required.");
  }

  await journalDatabase.journalEntries.put({
    ...entry,
    userId: String(entry.userId),
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteLocalEntry(userId, localId) {
  if (!userId || !localId) return;

  const entry = await journalDatabase.journalEntries.get(localId);

  if (entry && entry.userId === String(userId)) {
    await journalDatabase.journalEntries.delete(localId);
  }
}

export async function clearLocalEntries(userId) {
  if (!userId) return;

  await journalDatabase.journalEntries
    .where("userId")
    .equals(String(userId))
    .delete();
}

export default journalDatabase;
