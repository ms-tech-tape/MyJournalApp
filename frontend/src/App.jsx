
import { useEffect, useMemo, useRef, useState } from "react";
import Auth from "./Auth";
import { authClient } from "./auth-client";
import { apiRequest } from "./api";

import {
  getLocalEntries,
  saveLocalEntry,
  deleteLocalEntry,
  findLocalEntry,
  getPendingEntries,
  markEntryForDeletion,
  updateLocalEntryIfUnchanged,
} from "./db/journalDatabase";

import {
  BookHeart,
  BookOpen,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  Cloud,
  Heart,
  Home,
  LogOut,
  Menu,
  Moon,
  PenLine,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  Trash2,
  X,
} from "lucide-react";

import "./App.css";

// Convert server or locally cached entries into dashboard format.
function formatEntries(entries) {
  const uniqueEntries = new Map();

  for (const entry of entries) {
    if (entry.syncStatus === "pending-delete") continue;

    const key =
      entry.serverId ||
      entry.clientId ||
      entry._id ||
      entry.id;

    if (!uniqueEntries.has(String(key))) {
      uniqueEntries.set(String(key), entry);
    }
  }

  return Array.from(uniqueEntries.values()).map((entry) => ({
    id: entry.serverId || entry._id || entry.id,
    localId: entry.id,
    serverId: entry.serverId || null,
    clientId: entry.clientId || null,
    syncStatus: entry.syncStatus || "synced",
    title: entry.title,
    content: entry.content,
    mood: entry.mood,
    date: new Date(entry.date).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
    color: "lavender",
  }));
}

// Convert a MongoDB entry into our IndexedDB format.
function prepareLocalEntry(entry, userId) {
  return {
    id: `server:${entry._id}`,
    serverId: String(entry._id),
    clientId: entry.clientId || null,
    userId: String(userId),
    title: entry.title,
    content: entry.content,
    mood: entry.mood,
    date: entry.date,
    syncStatus: "synced",
  };
}

// Save server entries locally without creating duplicate records.
async function cacheServerEntries(serverEntries, userId) {
  const initialEntries = await getLocalEntries(userId);

  const serverIds = new Set(
    serverEntries.map((entry) => String(entry._id))
  );

  // Remove outdated synced entries that no longer exist on the server.
  for (const entry of initialEntries) {
    if (
      entry.syncStatus === "synced" &&
      entry.serverId &&
      !serverIds.has(String(entry.serverId))
    ) {
      await deleteLocalEntry(userId, entry.id);
    }
  }

  // Reconcile each server entry with its existing local record.
  for (const serverEntry of serverEntries) {
    const serverId = String(serverEntry._id);
    const clientId = serverEntry.clientId
      ? String(serverEntry.clientId)
      : null;

    // Fetch fresh records on every iteration to avoid using stale data.
    const currentEntries = await getLocalEntries(userId);

    // Match by either server ID or client-generated ID.
    const matchingEntries = currentEntries.filter((entry) => {
      const sameServerId =
        String(entry.serverId || "") === serverId ||
        entry.id === `server:${serverId}`;

      const sameClientId =
        clientId &&
        String(entry.clientId || "") === clientId;

      return sameServerId || sameClientId;
    });

    // Prefer an entry with pending local changes.
    const pendingEntry = matchingEntries.find(
      (entry) =>
        entry.syncStatus &&
        entry.syncStatus !== "synced"
    );

    if (pendingEntry) {
      // Attach the server ID while preserving newer local changes.
      if (!pendingEntry.serverId) {
        await saveLocalEntry({
          ...pendingEntry,
          serverId,
        });
      }

      // Remove other copies of this same journal entry.
      for (const duplicate of matchingEntries) {
        if (duplicate.id !== pendingEntry.id) {
          await deleteLocalEntry(userId, duplicate.id);
        }
      }

      continue;
    }

    // Reuse an existing local record whenever possible.
    const primaryEntry =
      matchingEntries.find(
        (entry) => entry.id === `server:${serverId}`
      ) || matchingEntries[0];

    const preparedEntry = prepareLocalEntry(
      serverEntry,
      userId
    );

    await saveLocalEntry({
      ...preparedEntry,
      id: primaryEntry?.id || preparedEntry.id,
    });

    // Remove any remaining duplicate copies.
    for (const duplicate of matchingEntries) {
      if (
        duplicate.id !==
        (primaryEntry?.id || preparedEntry.id)
      ) {
        await deleteLocalEntry(userId, duplicate.id);
      }
    }
  }

  return getLocalEntries(userId);
}

function App() {
  // Better Auth session
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();

  const user = session?.user ?? null;

  // Journal entries
  const [entries, setEntries] = useState([]);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [apiError, setApiError] = useState("");
  const [connectionNotice, setConnectionNotice] = useState("");

  // Dashboard states
  const [search, setSearch] = useState("");
  const [showEditor, setShowEditor] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [activeNav, setActiveNav] = useState("Home");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Journal editor states
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("Happy");

  // Prevent duplicate saves
  const [isSaving, setIsSaving] = useState(false);
  const saveLockRef = useRef(false);

  // Track automatic synchronization
  const [isSyncing, setIsSyncing] = useState(false);
  const syncLockRef = useRef(false);

  // Track entries currently being deleted
  const [deletingIds, setDeletingIds] = useState(new Set());
  const deletingIdsRef = useRef(new Set());

  // Automatically synchronize pending journal operations.
  async function synchronizeEntries() {
    if (!user?.id || !navigator.onLine || syncLockRef.current) {
      return;
    }

    syncLockRef.current = true;
    setIsSyncing(true);

    let networkFailure = false;

    function isNetworkFailure(error) {
      return (
        !navigator.onLine ||
        error instanceof TypeError ||
        error.message === "Failed to fetch"
      );
    }

    try {
      const pendingEntries = await getPendingEntries(user.id);

      for (const entry of pendingEntries) {
        if (!navigator.onLine) {
          networkFailure = true;
          break;
        }

        try {
          // CREATE
          if (entry.syncStatus === "pending-create") {
            const result = await apiRequest("/api/journals", {
              method: "POST",
              body: JSON.stringify({
                title: entry.title,
                content: entry.content,
                mood: entry.mood,
                date: entry.date,
                clientId: entry.clientId,
              }),
            });

            const serverId = String(result.data._id);

            const updated = await updateLocalEntryIfUnchanged(
              user.id,
              entry.id,
              entry.updatedAt,
              {
                serverId,
                syncStatus: "synced",
              }
            );

            // Preserve newer local edits if the entry changed
            // while the server request was in progress.
            if (!updated) {
              const currentEntry = await findLocalEntry(
                user.id,
                entry.id
              );

              if (currentEntry && !currentEntry.serverId) {
                await saveLocalEntry({
                  ...currentEntry,
                  serverId,
                  syncStatus:
                    currentEntry.syncStatus === "pending-delete"
                      ? "pending-delete"
                      : "pending-update",
                });
              }
            }
          }

          // UPDATE
          else if (
            entry.syncStatus === "pending-update" &&
            entry.serverId
          ) {
            await apiRequest(`/api/journals/${entry.serverId}`, {
              method: "PUT",
              body: JSON.stringify({
                title: entry.title,
                content: entry.content,
                mood: entry.mood,
                date: entry.date,
              }),
            });

            await updateLocalEntryIfUnchanged(
              user.id,
              entry.id,
              entry.updatedAt,
              {
                syncStatus: "synced",
              }
            );
          }

          // DELETE
          else if (
            entry.syncStatus === "pending-delete" &&
            entry.serverId
          ) {
            await apiRequest(`/api/journals/${entry.serverId}`, {
              method: "DELETE",
            });

            await deleteLocalEntry(user.id, entry.id);
          }

          // Remove local-only deletion markers.
          else if (entry.syncStatus === "deleted") {
            await deleteLocalEntry(user.id, entry.id);
          }
        } catch (error) {
          if (isNetworkFailure(error)) {
            networkFailure = true;
            break;
          }

          console.error(
            "Unable to synchronize journal entry:",
            entry.id,
            error
          );

          setApiError(
            error.message || "Unable to synchronize a journal entry."
          );
        }
      }

      const remainingEntries = await getLocalEntries(user.id);

      setEntries(formatEntries(remainingEntries));

      const remainingPending = remainingEntries.filter(
        (entry) =>
          entry.syncStatus &&
          entry.syncStatus !== "synced"
      );

      if (networkFailure) {
        setConnectionNotice(
          "Some journal changes are still waiting for an internet connection."
        );
      } else if (remainingPending.length === 0) {
        setConnectionNotice("All journal changes are synchronized.");
      } else {
        setConnectionNotice(
          `${remainingPending.length} journal change(s) are waiting to sync.`
        );
      }
    } catch (error) {
      console.error("Journal synchronization error:", error);

      if (!navigator.onLine || isNetworkFailure(error)) {
        setConnectionNotice(
          "Your journal changes are saved on this device and waiting to sync."
        );
      } else {
        setApiError(
          error.message || "Unable to synchronize your journal."
        );
      }
    } finally {
      syncLockRef.current = false;
      setIsSyncing(false);
    }
  }

  // Load cached entries first, then refresh from MongoDB.
  useEffect(() => {
    if (!user?.id) {
      setEntries([]);
      return;
    }

    let cancelled = false;

    async function loadEntries() {
      setLoadingEntries(true);
      setApiError("");
      setConnectionNotice("");

      try {
        // Step 1: Load local entries immediately.
        const localEntries = await getLocalEntries(user.id);

        if (cancelled) return;

        setEntries(formatEntries(localEntries));

        // Step 2: Refresh from backend.
        try {
          const result = await apiRequest("/api/journals");
          const serverEntries = result.data || [];

          // Step 3: Reconcile server and local entries.
          const updatedLocalEntries = await cacheServerEntries(
            serverEntries,
            user.id
          );

          if (cancelled) return;

          setEntries(formatEntries(updatedLocalEntries));
          setConnectionNotice("");

          // Step 4: Synchronize pending offline changes.
          await synchronizeEntries();
        } catch (error) {
          if (cancelled) return;

          console.error("Unable to refresh journal entries:", error);

          if (localEntries.length > 0) {
            setConnectionNotice(
              "You're viewing saved entries. Connect to the internet to refresh your journal."
            );
          } else {
            setApiError(
              "Unable to load journal entries. Please check your internet connection."
            );
          }
        }
      } catch (error) {
        if (cancelled) return;

        console.error("Unable to access local journal storage:", error);

        setApiError(
          "Unable to access your local journal storage."
        );
      } finally {
        if (!cancelled) {
          setLoadingEntries(false);
        }
      }
    }

    loadEntries();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Automatically synchronize when internet returns.
  useEffect(() => {
    if (!user?.id) return;

    const handleOnline = () => {
      synchronizeEntries();
    };

    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("online", handleOnline);
    };
  }, [user]);

  // Refresh entries after creating or editing.
  async function refreshEntries() {
    const result = await apiRequest("/api/journals");
    const serverEntries = result.data || [];

    const updatedLocalEntries = await cacheServerEntries(
      serverEntries,
      user.id
    );

    setEntries(formatEntries(updatedLocalEntries));
    setConnectionNotice("");
  }

  // Search entries.
  const filteredEntries = useMemo(() => {
    return entries.filter((entry) =>
      `${entry.title} ${entry.content}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [entries, search]);

  // Wait until Better Auth checks the existing session.
  if (isSessionPending) {
    return <div className="auth-page">Loading your journal...</div>;
  }

  // Authentication screen.
  if (!user) {
    return <Auth />;
  }

  // Open new journal entry.
  function openNewEntry() {
    setEditingEntry(null);
    setTitle("");
    setContent("");
    setMood("Happy");
    setApiError("");
    setShowEditor(true);
  }

  // Open existing journal entry.
  function openEditEntry(entry) {
    setEditingEntry(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setMood(entry.mood);
    setApiError("");
    setShowEditor(true);
  }

  // Create or update a journal entry.
  async function saveEntry(event) {
    event.preventDefault();

    if (!title.trim() || !content.trim()) return;
    if (saveLockRef.current) return;

    saveLockRef.current = true;
    setIsSaving(true);
    setApiError("");

    const journalData = {
      title: title.trim(),
      content: content.trim(),
      mood,
    };

    function isNetworkFailure(error) {
      return (
        !navigator.onLine ||
        error instanceof TypeError ||
        error.message === "Failed to fetch"
      );
    }

    async function saveOffline(entry) {
      await saveLocalEntry(entry);

      const updatedEntries = await getLocalEntries(user.id);

      setEntries(formatEntries(updatedEntries));

      setConnectionNotice(
        "Your journal entry is saved on this device. It will sync when synchronization is available."
      );
    }

    try {
      // EDIT AN EXISTING ENTRY.
      if (editingEntry) {
        const localEntry = await findLocalEntry(
          user.id,
          editingEntry.localId || editingEntry.id
        );

        if (!localEntry) {
          throw new Error(
            "Could not find this journal entry in local storage."
          );
        }

        if (
          !navigator.onLine ||
          localEntry.syncStatus !== "synced"
        ) {
          await saveOffline({
            ...localEntry,
            ...journalData,
            syncStatus: localEntry.serverId
              ? "pending-update"
              : "pending-create",
          });
        } else {
          try {
            await apiRequest(
              `/api/journals/${localEntry.serverId}`,
              {
                method: "PUT",
                body: JSON.stringify(journalData),
              }
            );

            await refreshEntries();
          } catch (error) {
            if (!isNetworkFailure(error)) {
              throw error;
            }

            await saveOffline({
              ...localEntry,
              ...journalData,
              syncStatus: "pending-update",
            });
          }
        }
      }

      // CREATE A NEW ENTRY.
      else {
        const clientId = crypto.randomUUID();

        const localEntry = {
          id: `local:${clientId}`,
          clientId,
          userId: String(user.id),
          ...journalData,
          date: new Date().toISOString(),
          syncStatus: "pending-create",
        };

        if (!navigator.onLine) {
          await saveOffline(localEntry);
        } else {
          try {
            await apiRequest("/api/journals", {
              method: "POST",
              body: JSON.stringify({
                ...journalData,
                clientId,
              }),
            });

            await refreshEntries();
          } catch (error) {
            if (!isNetworkFailure(error)) {
              throw error;
            }

            await saveOffline(localEntry);
          }
        }
      }

      setShowEditor(false);
      setEditingEntry(null);
      setTitle("");
      setContent("");
      setMood("Happy");
    } catch (error) {
      setApiError(
        error.message || "Unable to save your journal entry."
      );
    } finally {
      saveLockRef.current = false;
      setIsSaving(false);
    }
  }

  // Delete journal entry.
  async function deleteEntry(id) {
    if (deletingIdsRef.current.has(id)) return;

    const confirmed = window.confirm(
      "Delete this journal entry?"
    );

    if (!confirmed) return;

    deletingIdsRef.current.add(id);

    setDeletingIds((current) => {
      const updated = new Set(current);
      updated.add(id);
      return updated;
    });

    setApiError("");
    setConnectionNotice("");

    let localEntry = null;

    function isNetworkFailure(error) {
      return (
        !navigator.onLine ||
        error instanceof TypeError ||
        error.message === "Failed to fetch"
      );
    }

    try {
      localEntry = await findLocalEntry(user.id, id);

      if (!localEntry) {
        throw new Error(
          "Local journal entry not found. Please refresh while online."
        );
      }

      if (!localEntry.serverId) {
        await deleteLocalEntry(user.id, localEntry.id);
      } else if (!navigator.onLine) {
        await markEntryForDeletion(user.id, localEntry.id);
      } else {
        try {
          await apiRequest(`/api/journals/${localEntry.serverId}`, {
            method: "DELETE",
          });

          await deleteLocalEntry(user.id, localEntry.id);
        } catch (error) {
          if (!isNetworkFailure(error)) {
            throw error;
          }

          await markEntryForDeletion(user.id, localEntry.id);
        }
      }

      setEntries((current) =>
        current.filter((entry) => entry.id !== id)
      );

      if (!navigator.onLine) {
        setConnectionNotice(
          "Your journal entry deletion is saved on this device. It will sync when synchronization is available."
        );
      }
    } catch (error) {
      setApiError(
        error.message || "Unable to delete this entry."
      );
    } finally {
      deletingIdsRef.current.delete(id);

      setDeletingIds((current) => {
        const updated = new Set(current);
        updated.delete(id);
        return updated;
      });
    }
  }

  // Logout.
  async function handleLogout() {
    try {
      const result = await authClient.signOut();

      if (result.error) {
        throw new Error(result.error.message);
      }

      setEntries([]);
      setSearch("");
      setActiveNav("Home");
      setShowEditor(false);
      setConnectionNotice("");
      setApiError("");
    } catch (error) {
      setApiError(error.message || "Unable to log out.");
    }
  }

  const navigation = [
    { label: "Home", icon: Home },
    { label: "My Journal", icon: BookOpen },
    { label: "Calendar", icon: CalendarDays },
    { label: "Favorites", icon: Heart },
  ];

  return (
    <div className={darkMode ? "app dark-mode" : "app"}>
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <BookHeart size={23} />
          </div>

          <span>My Journal</span>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">MENU</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`nav-item ${
                  activeNav === item.label ? "active" : ""
                }`}
                onClick={() => {
                  setActiveNav(item.label);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-label">PREFERENCES</div>

          <button
            className="nav-item"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>
          </button>

          <button className="nav-item">
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <button className="nav-item">
            <CircleHelp size={19} />
            <span>Help & Support</span>
          </button>

          <div className="profile">
            <div className="avatar">
              {(user.name || "M").charAt(0).toUpperCase()}
            </div>

            <div className="profile-info">
              <strong>{user.name || "My Profile"}</strong>
              <span>Journal Writer</span>
            </div>

            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenu(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            My Journal <ChevronRight size={15} /> {activeNav}
          </div>

          <div className="topbar-right">
            <div className="cloud-status">
              <Cloud size={17} />
              <span>Cloud workspace</span>
            </div>

            <div className="avatar small-avatar">
              {(user.name || "M").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-section">
            <div>
              <div className="date-label">
                <CalendarDays size={15} />

                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </div>

              <h1>
                Welcome back, <span>{user.name || "Writer"}!</span>
              </h1>

              <p>
                Every thought deserves a place. Take a moment for yourself
                today.
              </p>
            </div>

            <div className="welcome-decoration">
              <BookHeart size={65} strokeWidth={1.2} />
              <Sparkles className="sparkle-icon" size={23} />
            </div>
          </section>

          <section className="quote-card">
            <div className="quote-icon">
              <Sparkles size={21} />
            </div>

            <div>
              <p>
                "Your journal is a safe place where your thoughts can bloom."
              </p>
              <span>A little reminder for today</span>
            </div>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon purple">
                <BookOpen size={21} />
              </div>

              <div>
                <span>Total Entries</span>
                <h2>{entries.length}</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon pink">
                <CalendarDays size={21} />
              </div>

              <div>
                <span>This Month</span>
                <h2>
                  {entries.filter((entry) => {
                    const entryDate = new Date(entry.date);
                    const today = new Date();

                    return (
                      entryDate.getMonth() === today.getMonth() &&
                      entryDate.getFullYear() === today.getFullYear()
                    );
                  }).length}
                </h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon peach">
                <Heart size={21} />
              </div>

              <div>
                <span>Favorite Mood</span>
                <h2 className="mood-stat">
                  {entries.length > 0
                    ? entries[0].mood
                    : "No entries yet"}
                </h2>
              </div>
            </div>
          </section>

          <section className="entries-section">
            <div className="section-heading">
              <div>
                <h2>
                  {activeNav === "Home"
                    ? "Recent Entries"
                    : activeNav}
                </h2>

                <p>Your personal collection of memories and thoughts.</p>
              </div>

              <button
                className="new-entry-button"
                onClick={openNewEntry}
              >
                <Plus size={19} />
                New Entry
              </button>
            </div>

            <div className="entries-toolbar">
              <div className="search-box">
                <Search size={18} />

                <input
                  type="text"
                  placeholder="Search your memories..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <span className="entry-count">
                {filteredEntries.length} entries
              </span>
            </div>

            {loadingEntries && (
              <p>Loading your journal entries...</p>
            )}

            {isSyncing && (
              <p role="status" style={{ color: "#2563eb" }}>
                Syncing your journal entries...
              </p>
            )}

            {connectionNotice && (
              <p role="status" style={{ color: "#9a6700" }}>
                {connectionNotice}
              </p>
            )}

            {apiError && (
              <p role="alert" style={{ color: "red" }}>
                {apiError}
              </p>
            )}

            {!loadingEntries && (
              <>
                <div className="entries-grid">
                  {filteredEntries.map((entry) => (
                    <article
                      className={`entry-card ${entry.color}`}
                      key={entry.id}
                    >
                      <div className="entry-card-top">
                        <span className="entry-mood">
                          {entry.mood}
                        </span>

                        <button
                          className="delete-button"
                          onClick={() => deleteEntry(entry.id)}
                          disabled={deletingIds.has(entry.id)}
                          aria-label="Delete entry"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                      <button
                        className="entry-content"
                        onClick={() => openEditEntry(entry)}
                      >
                        <h3>{entry.title}</h3>
                        <p>{entry.content}</p>
                      </button>

                      <div className="entry-footer">
                        <span>{entry.date}</span>

                        <button
                          className="read-button"
                          onClick={() => openEditEntry(entry)}
                        >
                          Read more <ChevronRight size={15} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>

                {filteredEntries.length === 0 && !apiError && (
                  <div className="empty-state">
                    <BookHeart size={40} />

                    <h3>
                      {search
                        ? "No entries found"
                        : "Your journal is waiting"}
                    </h3>

                    <p>
                      {search
                        ? "Try another search or create a new journal entry."
                        : "Start writing your first memory today."}
                    </p>

                    <button
                      className="new-entry-button"
                      onClick={openNewEntry}
                    >
                      <Plus size={18} />
                      Write an Entry
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>

        <footer className="footer">
          Made with <Heart size={14} fill="currentColor" /> for your thoughts.
        </footer>
      </main>

      {showEditor && (
        <div
          className="modal-overlay"
          onClick={() => {
            if (!isSaving) setShowEditor(false);
          }}
        >
          <form
            className="editor-modal"
            onSubmit={saveEntry}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">
                  YOUR PERSONAL SPACE
                </span>

                <h2>
                  {editingEntry
                    ? "Edit your entry"
                    : "New Journal Entry"}
                </h2>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setShowEditor(false)}
                disabled={isSaving}
                aria-label="Close editor"
              >
                <X size={21} />
              </button>
            </div>

            <label htmlFor="entry-title">Title</label>

            <input
              id="entry-title"
              type="text"
              placeholder="Give your day a title..."
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />

            <label htmlFor="entry-mood">
              How are you feeling?
            </label>

            <select
              id="entry-mood"
              value={mood}
              onChange={(event) => setMood(event.target.value)}
            >
              <option>Happy</option>
              <option>Grateful</option>
              <option>Motivated</option>
              <option>Peaceful</option>
              <option>Sad</option>
              <option>Thoughtful</option>
            </select>

            <label htmlFor="entry-content">Your thoughts</label>

            <textarea
              id="entry-content"
              placeholder="Start writing your thoughts here..."
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows="7"
              required
            />

            {apiError && (
              <p role="alert" style={{ color: "red" }}>
                {apiError}
              </p>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowEditor(false)}
                disabled={isSaving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="new-entry-button"
                disabled={isSaving}
              >
                <PenLine size={17} />
                {isSaving ? "Saving..." : "Save Entry"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;




