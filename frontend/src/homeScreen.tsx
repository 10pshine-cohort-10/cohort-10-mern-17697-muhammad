import { useEffect, useState, useRef } from "react";
import {
  GETRequestHandler,
  POSTRequestHandler,
  PATCHRequestHandler,
  type NotePayload,
} from "./api";
import "./styles/homeScreen.css";
import { useNavigate } from "react-router-dom";
import HoldButton from "./components/HoldButton";

interface NoteMeta {
  info: Record<string, string | number>;
  notes?: Note[];
}

interface Note {
  id: string;
  title: string;
  content: string;
  isArchived: boolean;
  isPinned: boolean;
  createdAt: Date;
  updatedAt: Date;
}

type StatusIconOptions = "cloud-check.png" | "cloud-x.png" | "repeat.png";

interface QueuedDraft {
  data: NotePayload;
  session: number;
}

export default function HomeScreen() {
  const navigate = useNavigate();

  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [noteId, setNoteId] = useState("");
  const [isTrash, setIsTrash] = useState(false);
  const [notes, setNotes] = useState<NoteMeta | null>(null);
  const [statusIcon, setStatusIcon] =
    useState<StatusIconOptions>("cloud-check.png");

  // Debounce management
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Save serialization
  const saveInFlight = useRef(false);
  const queuedDraft = useRef<QueuedDraft | null>(null);

  // Editor identity management
  const activeNoteId = useRef("");
  const editorSession = useRef(0);

  const cancelPendingSave = () => {
    if (debounceTimer.current !== null) {
      clearTimeout(debounceTimer.current);
      debounceTimer.current = null;
    }
  };

  async function fetchNotes() {
    const result = await GETRequestHandler("/notes");

    if (Array.isArray(result)) {
      const [status, data] = result;

      if (status === 200) {
        setNotes(data as NoteMeta);
      }
    }
  }

  useEffect(() => {
    document.title = "Home";
    fetchNotes();

    return () => {
      cancelPendingSave();
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;

    cancelPendingSave();

    debounceTimer.current = setTimeout(() => {
      debounceTimer.current = null;
      void saveNote();
    }, 1000);

    return () => cancelPendingSave();
  }, [title, content, expanded, noteId]);

  const updateStatusIcon = (icon: StatusIconOptions) => {
    setTimeout(() => {
      setStatusIcon(icon);
    }, 500);
  };

  // Serialized save queue
  async function saveNote(): Promise<boolean> {
    const data: NotePayload = { title, content };
    const session = editorSession.current;

    if (!title.trim() && !content.trim()) return true;

    // Never start another request while one is running.
    if (saveInFlight.current) {
      queuedDraft.current = { data, session };
      return false;
    }

    saveInFlight.current = true;

    let next: QueuedDraft | null = { data, session };
    let allSuccessful = true;

    try {
      while (next) {
        // Discard stale editor work without discarding newer queued work.
        if (next.session !== editorSession.current) {
          next = queuedDraft.current;
          queuedDraft.current = null;
          continue;
        }

        setStatusIcon("repeat.png");

        const id = activeNoteId.current;
        let success = false;

        if (!id) {
          const result = await POSTRequestHandler<NotePayload>(
            "/notes",
            next.data,
          );

          if (Array.isArray(result) && result[0] === 201) {
            const newId = (result[1] as { noteId: string }).noteId;

            // Only update the currently active editor.
            if (next.session === editorSession.current) {
              activeNoteId.current = newId;
              setNoteId(newId);
              updateStatusIcon("cloud-check.png");
            }

            success = true;
          }
        } else {
          const result = await PATCHRequestHandler(`/notes/${id}`, next.data);

          if (Array.isArray(result) && result[0] === 200) {
            if (next.session === editorSession.current) {
              updateStatusIcon("cloud-check.png");
            }

            success = true;
          }
        }

        if (!success) {
          allSuccessful = false;

          if (next.session === editorSession.current) {
            updateStatusIcon("cloud-x.png");
          }
        }

        // Pick up the latest draft submitted during the request.
        next = queuedDraft.current;
        queuedDraft.current = null;
      }
    } catch (error) {
      console.error("Failed to save note:", error);
      allSuccessful = false;
      updateStatusIcon("cloud-x.png");
    } finally {
      saveInFlight.current = false;
    }

    return allSuccessful;
  }

  // Start a new editor session.
  const openNewNote = () => {
    cancelPendingSave();

    editorSession.current++;
    activeNoteId.current = "";
    queuedDraft.current = null;

    setTitle("");
    setContent("");
    setNoteId("");
    setExpanded(true);
  };

  // Open an existing note in a new editor session.
  const openExistingNote = (note: Note) => {
    cancelPendingSave();

    editorSession.current++;
    activeNoteId.current = note.id;
    queuedDraft.current = null;

    setTitle(note.title);
    setContent(note.content);
    setNoteId(note.id);
    setExpanded(true);
  };

  // Close the editor after all saves for this session finish.
  const closeEditor = async () => {
    cancelPendingSave();

    const success = await saveNote();

    // If another save was already running, wait for its queue.
    while (saveInFlight.current) {
      await new Promise<void>((resolve) => setTimeout(resolve, 20));
    }

    if (!success) {
      return;
    }

    await fetchNotes();

    cancelPendingSave();
    setExpanded(false);

    editorSession.current++;
    activeNoteId.current = "";
    queuedDraft.current = null;
  };

  return (
    <>
      <div id="topbar">
        <img
          src="icon.png"
          height={70}
          width={70}
          style={{ display: "inline" }}
        />

        <h4 style={{ marginTop: "1rem" }}>Notes</h4>

        <div id="searchbar">
          <img
            src="icons/magnifying-glass.png"
            id="searchIcon"
            height={20}
            width={20}
          />
          <input type="text" placeholder="Search notes" />
        </div>

        <div id="footer">
          <img src={`icons/${statusIcon}`} id="status" height={30} width={30} />

          <button
            className="btn btn-outline-primary"
            id="trash"
            title={!isTrash ? "Trash" : "Home"}
            onClick={() => {
              setIsTrash(!isTrash);
            }}
          >
            <img
              src={`icons/${!isTrash ? "trash.png" : "house.png"}`}
              height={25}
              width={25}
            />
          </button>

          <HoldButton
            backgroundColor="#27272a"
            fillColor="#dc3745"
            textColor="#f5f5f5"
            fillTextColor="#ffffff"
            size="md"
            radius={14}
            fillDirection="right"
            holdTime={1500}
            releaseTime={200}
            pressScale={0.97}
            wave
            waveAmplitude={6}
            glow
            resetAfter={1000}
            onHold={async () => {
              const result = await GETRequestHandler("/auth/logout");

              if (Array.isArray(result)) {
                const [status] = result;

                if (status === 200) {
                  navigate("/auth", { replace: true });
                  return;
                }
              }

              alert("Oops! Failed to Logout");
            }}
          >
            <span className="flex items-center gap-2">Hold to Log Out</span>
          </HoldButton>
        </div>
      </div>

      <hr />

      <div id="main">
        <div id="hero">
          <div id="greet">
            <h2 style={{ margin: 0 }}>
              {getGreeting()} {notes?.info["userName"]}
            </h2>

            <p>
              You{" "}
              {notes?.info["count"] == 0
                ? "don't have any note. Create your first one!"
                : `have ${notes?.info["count"]} note${notes?.info["count"] == 1 ? "" : "s"}.`}
            </p>
          </div>

          <div id="stats">
            <div className="statitem" style={{ backgroundColor: "#ff9b54" }}>
              <h3>{notes?.info["count"]}</h3>
              <p>Notes</p>
            </div>

            <div
              className="statitem"
              style={{ backgroundColor: "#b9314f", color: "white" }}
            >
              <h3>{notes?.info["numPinned"]}</h3>
              <p>Pinned</p>
            </div>
          </div>
        </div>

        <div className="note-editor">
          {!expanded ? (
            <button className="note-collapsed" onClick={openNewNote}>
              Take a note...
            </button>
          ) : (
            <div className="note-expanded">
              <input
                type="text"
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
              />

              <textarea
                placeholder="Take a note..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />

              <div className="note-actions">
                <button
                  onClick={closeEditor}
                  className="btn btn-outline-danger"
                >
                  Close
                </button>
                {statusIcon === "cloud-x.png" && (
                  <button
                    onClick={() => {
                      void saveNote();
                    }}
                    className="btn btn-outline-primary"
                  >
                    Retry Save
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div id="card-container">
          {notes?.notes &&
            notes.notes.map((n) => (
              <button
                type="button"
                className="card"
                key={n.id}
                onClick={() => openExistingNote(n)}
              >
                <div className="card-body">
                  <h5 className="card-title">{n.title}</h5>

                  <h6 className="card-subtitle mb-2 text-muted">
                    Last Updated: {timeFormatter(n.updatedAt)}
                  </h6>

                  <p className="card-text">{n.content}</p>
                </div>
              </button>
            ))}
        </div>
      </div>
    </>
  );
}

function getGreeting() {
  const hr = new Date().getHours();

  if (hr > 5 && hr < 12) return "Good morning,";
  if (hr < 15) return "Good afternoon,";
  if (hr < 20) return "Good evening,";

  return "Cooking up late?";
}

function timeFormatter(time: Date): string {
  const date = new Date(time);
  const diff = Date.now() - date.getTime();

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minutes ago`;
  if (hours < 24) return `${hours} hours ago`;
  if (days < 7) return `${days} days ago`;

  return date.toLocaleDateString();
}
