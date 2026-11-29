
import { useMemo, useState } from "react";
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

const initialEntries = [
  {
    id: 1,
    title: "A beautiful beginning",
    content: "Today I decided to start writing my thoughts...",
    mood: "Happy",
    date: "November 29, 2026",
    color: "lavender",
  },
  {
    id: 2,
    title: "Little things matter",
    content: "Sometimes the smallest moments bring the biggest happiness...",
    mood: "Grateful",
    date: "November 28, 2026",
    color: "peach",
  },
  {
    id: 3,
    title: "Learning and growing",
    content: "Every day is a new opportunity to become better...",
    mood: "Motivated",
    date: "November 27, 2026",
    color: "blue",
  },
];

function App() {
  const [entries, setEntries] = useState(initialEntries);
  const [search, setSearch] = useState("");
  const [showEditor, setShowEditor] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [activeNav, setActiveNav] = useState("Home");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("Happy");

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) =>
      `${entry.title} ${entry.content}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [entries, search]);

  function openNewEntry() {
    setEditingEntry(null);
    setTitle("");
    setContent("");
    setMood("Happy");
    setShowEditor(true);
  }

  function openEditEntry(entry) {
    setEditingEntry(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setMood(entry.mood);
    setShowEditor(true);
  }

  function saveEntry(event) {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      return;
    }

    if (editingEntry) {
      setEntries((current) =>
        current.map((entry) =>
          entry.id === editingEntry.id
            ? { ...entry, title, content, mood }
            : entry
        )
      );
    } else {
      const newEntry = {
        id: Date.now(),
        title,
        content,
        mood,
        date: new Date().toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
        color: "lavender",
      };

      setEntries((current) => [newEntry, ...current]);
    }

    setShowEditor(false);
  }

  function deleteEntry(id) {
    const confirmed = window.confirm("Delete this journal entry?");

    if (confirmed) {
      setEntries((current) =>
        current.filter((entry) => entry.id !== id)
      );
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

          <button className="nav-item" onClick={() => setDarkMode(!darkMode)}>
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
            <div className="avatar">M</div>
            <div className="profile-info">
              <strong>My Profile</strong>
              <span>Journal Writer</span>
            </div>
            <LogOut size={18} className="logout-icon" />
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
              <span>Local workspace</span>
            </div>
            <div className="avatar small-avatar">M</div>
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
                Welcome back, <span>Writer!</span>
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
                <h2>{entries.length}</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon peach">
                <Heart size={21} />
              </div>
              <div>
                <span>Favorite Mood</span>
                <h2 className="mood-stat">Happy ✨</h2>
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

              <button className="new-entry-button" onClick={openNewEntry}>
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

            <div className="entries-grid">
              {filteredEntries.map((entry) => (
                <article
                  className={`entry-card ${entry.color}`}
                  key={entry.id}
                >
                  <div className="entry-card-top">
                    <span className="entry-mood">{entry.mood}</span>

                    <button
                      className="delete-button"
                      onClick={() => deleteEntry(entry.id)}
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

            {filteredEntries.length === 0 && (
              <div className="empty-state">
                <BookHeart size={40} />
                <h3>No entries found</h3>
                <p>Try another search or create a new journal entry.</p>
                <button className="new-entry-button" onClick={openNewEntry}>
                  <Plus size={18} /> Write an Entry
                </button>
              </div>
            )}
          </section>
        </div>

        <footer className="footer">
          Made with <Heart size={14} fill="currentColor" /> for your thoughts.
        </footer>
      </main>

      {showEditor && (
        <div className="modal-overlay" onClick={() => setShowEditor(false)}>
          <form
            className="editor-modal"
            onSubmit={saveEntry}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">YOUR PERSONAL SPACE</span>
                <h2>
                  {editingEntry ? "Edit your entry" : "New Journal Entry"}
                </h2>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setShowEditor(false)}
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

            <label htmlFor="entry-mood">How are you feeling?</label>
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

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowEditor(false)}
              >
                Cancel
              </button>

              <button type="submit" className="new-entry-button">
                <PenLine size={17} />
                Save Entry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
