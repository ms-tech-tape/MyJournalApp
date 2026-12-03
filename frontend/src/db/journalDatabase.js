
import Dexie from "dexie";

const journalDatabase = new Dexie("MyJournalDatabase");

journalDatabase.version(1).stores({
  journalEntries:
    "id, userId, serverId, syncStatus, updatedAt, [userId+syncStatus], [userId+serverId]",
});

// Get all locally stored entries for one user.
export async function getLocalEntries(userId) {
  if (!userId) return [];

  return journalDatabase.journalEntries
    .where("userId")
    .equals(String(userId))
    .toArray();
}

// Save or update a local journal entry.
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

// Update a local entry only if it has not changed since synchronization started.
export async function updateLocalEntryIfUnchanged(
  userId,
  localId,
  expectedUpdatedAt,
  updates
) {
  if (!userId || !localId || !expectedUpdatedAt) {
    return false;
  }

  return journalDatabase.transaction(
    "rw",
    journalDatabase.journalEntries,
    async () => {
      const entry = await journalDatabase.journalEntries.get(localId);

      if (
        !entry ||
        entry.userId !== String(userId) ||
        entry.updatedAt !== expectedUpdatedAt
      ) {
        return false;
      }

      await journalDatabase.journalEntries.put({
        ...entry,
        ...updates,
        userId: String(userId),
        updatedAt: new Date().toISOString(),
      });

      return true;
    }
  );
}

// Find an entry using its local ID or server ID.
export async function findLocalEntry(userId, identifier) {
  if (!userId || !identifier) return null;

  const entries = await getLocalEntries(userId);

  return (
    entries.find(
      (entry) =>
        entry.id === identifier ||
        entry.serverId === String(identifier)
    ) || null
  );
}

// Get entries waiting for synchronization.
export async function getPendingEntries(userId) {
  if (!userId) return [];

  const entries = await getLocalEntries(userId);

  return entries.filter(
    (entry) =>
      entry.syncStatus &&
      entry.syncStatus !== "synced"
  );
}

// Mark an entry for deletion after connectivity returns.
export async function markEntryForDeletion(userId, localId) {
  if (!userId || !localId) return;

  const entry = await journalDatabase.journalEntries.get(localId);

  if (!entry || entry.userId !== String(userId)) return;

  await saveLocalEntry({
    ...entry,
    syncStatus: entry.serverId
      ? "pending-delete"
      : "deleted",
  });
}

// Delete a local entry after its server operation succeeds.
export async function deleteLocalEntry(userId, localId) {
  if (!userId || !localId) return;

  const entry = await journalDatabase.journalEntries.get(localId);

  if (entry && entry.userId === String(userId)) {
    await journalDatabase.journalEntries.delete(localId);
  }
}

// Clear only the selected user's local entries.
export async function clearLocalEntries(userId) {
  if (!userId) return;

  await journalDatabase.journalEntries
    .where("userId")
    .equals(String(userId))
    .delete();
}

export default journalDatabase;
