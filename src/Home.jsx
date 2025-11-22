// src/Home.jsx
import React, { useEffect, useState, useMemo } from "react";
import { signOut } from "firebase/auth";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  doc,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { useTheme } from "./ThemeContext";
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from "./constants";

// Components
import DashboardBanner from "./DashboardBanner";
import NoteCalendar from "./NoteCalendar";
import Sidebar from "./components/Sidebar";
import NoteGrid from "./components/NoteGrid";
import TrashView from "./components/TrashView";
import NoteModal from "./components/NoteModal";
import UnlockModal from "./components/UnlockModal";
import PasswordModal from "./components/PasswordModal";
import ConfirmModal from "./components/ConfirmModal";

export default function Home({ user }) {
  const uid = user?.uid;
  const { theme, toggleTheme } = useTheme();
  const [notes, setNotes] = useState([]);
  const [folders, setFolders] = useState(["All Notes", "Trash"]);
  const [activeFolder, setActiveFolder] = useState("All Notes");
  const [selectedNote, setSelectedNote] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [loading, setLoading] = useState(true);

  // only for opening locked notes
  const [unlockModal, setUnlockModal] = useState({
    show: false,
    noteId: null,
    error: "",
  });

  // Custom password modal (replaces window.prompt for Chrome compatibility)
  const [passwordModal, setPasswordModal] = useState({
    show: false,
    title: "",
    noteId: null,
    password: "",
    onConfirm: null,
  });

  // Custom confirmation modal (replaces window.confirm for Chrome compatibility)
  const [confirmModal, setConfirmModal] = useState({
    show: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  useEffect(() => {
    if (!uid) return;
    setLoading(true);
    const colRef = collection(db, "users", uid, "notes");
    const q = query(colRef, orderBy("updatedAt", "desc"));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const arr = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setNotes(arr);

        // build folder list
        const folderSet = new Set(["All Notes", "Trash"]);
        arr.forEach((n) => {
          if (n.folder && !n.deleted) folderSet.add(n.folder);
        });
        setFolders(Array.from(folderSet));
        setLoading(false);
      },
      (err) => {
        console.error("notes snapshot error", err);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [uid]);

  /* ---------- Filtering & sorting ---------- */

  const filteredNotes = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return notes.filter((n) => {
      if (activeFolder === "Trash") {
        if (!n.deleted) return false;
      } else {
        if (n.deleted) return false;
        if (activeFolder !== "All Notes" && n.folder !== activeFolder) return false;
      }

      if (!q) return true;
      const title = (n.title || "").toLowerCase();
      const content = (n.content || "").toLowerCase();
      return title.includes(q) || content.includes(q);
    });
  }, [notes, activeFolder, searchQ]);

  // pinned first, then newest updated
  const sortedActiveNotes = useMemo(() => {
    if (activeFolder === "Trash") return filteredNotes;
    const arr = [...filteredNotes];
    arr.sort((a, b) => {
      const pa = a.pinned ? 1 : 0;
      const pb = b.pinned ? 1 : 0;
      if (pa !== pb) return pb - pa; // pinned first
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
    return arr;
  }, [filteredNotes, activeFolder]);

  const trashUnlockedCount = useMemo(
    () => notes.filter((n) => n.deleted && !n.lockHash).length,
    [notes]
  );

  /* ---------- Helpers for passwords ---------- */

  async function sha256Hex(message) {
    const enc = new TextEncoder();
    const data = enc.encode(message);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  /* ---------- CRUD operations ---------- */

  const createNote = async (folder = null) => {
    if (!uid) return;
    try {
      const colRef = collection(db, "users", uid, "notes");
      const now = Date.now();
      const newNote = {
        title: "Untitled Note",
        content: "",
        folder: folder || null,
        createdAt: now,
        updatedAt: now,
        pinned: false,
        deleted: false,
        deletedAt: null,
        lockHash: null,
        color: 'amber', // default color
        images: [], // array of image URLs
      };
      const docRef = await addDoc(colRef, newNote);
      setSelectedNote({ id: docRef.id, ...newNote });
      setModalOpen(true);
    } catch (err) {
      console.error("create note error", err);
      alert("Could not create note: " + err.message);
    }
  };

  const moveToTrashWithPassword = async (noteId, passwordToCheck) => {
    if (!uid || !noteId) return;
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;

    if (note.lockHash && passwordToCheck) {
      try {
        const hash = await sha256Hex(passwordToCheck);
        if (hash !== note.lockHash) {
          alert("Incorrect password.");
          return;
        }
      } catch (e) {
        console.error("password check error", e);
        alert("Could not verify password.");
        return;
      }
    }

    try {
      await updateDoc(doc(db, "users", uid, "notes", noteId), {
        deleted: true,
        deletedAt: Date.now(),
        updatedAt: Date.now(),
      });
      setModalOpen(false);
      setSelectedNote(null);
    } catch (err) {
      console.error("move to trash err", err);
      alert("Failed to move to trash: " + err.message);
    }
  };

  const moveToTrash = async (noteId) => {
    if (!uid || !noteId) return;
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;

    if (note.lockHash) {
      setPasswordModal({
        show: true,
        title: "Move to Trash",
        noteId: noteId,
        password: "",
        onConfirm: (pwd) => moveToTrashWithPassword(noteId, pwd),
      });
    } else {
      await moveToTrashWithPassword(noteId, null);
    }
  };

  const restoreFromTrash = async (noteId) => {
    if (!uid || !noteId) return;
    try {
      await updateDoc(doc(db, "users", uid, "notes", noteId), {
        deleted: false,
        deletedAt: null,
        updatedAt: Date.now(),
      });
    } catch (err) {
      console.error("restore err", err);
      alert("Restore failed: " + err.message);
    }
  };

  const permanentlyDeleteWithPassword = async (noteId, passwordToCheck) => {
    if (!uid || !noteId) return;
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;

    // Verify password if needed
    if (note.lockHash && passwordToCheck) {
      try {
        const hash = await sha256Hex(passwordToCheck);
        if (hash !== note.lockHash) {
          alert("Incorrect password.");
          return;
        }
      } catch (e) {
        console.error("password check error", e);
        alert("Could not verify password.");
        return;
      }
    }

    // Only ask for confirmation if we didn't just enter a password
    if (!passwordToCheck && !window.confirm("Permanently delete this note?")) return;

    try {
      await deleteDoc(doc(db, "users", uid, "notes", noteId));
      setModalOpen(false);
      setSelectedNote(null);
    } catch (err) {
      console.error("permanent delete err", err);
      alert("Delete failed: " + err.message);
    }
  };

  const permanentlyDelete = async (noteId) => {
    if (!uid || !noteId) return;
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;

    if (note.lockHash) {
      setPasswordModal({
        show: true,
        title: "This note is locked. Enter password to delete.",
        noteId: noteId,
        password: "",
        onConfirm: (pwd) => permanentlyDeleteWithPassword(noteId, pwd),
      });
    } else {
      await permanentlyDeleteWithPassword(noteId, null);
    }
  };

  const deleteAllUnlockedInTrash = async () => {
    if (!uid) return;
    const trashUnlocked = notes.filter((n) => n.deleted && !n.lockHash);
    if (trashUnlocked.length === 0) return;

    setConfirmModal({
      show: true,
      title: "Delete All Unlocked",
      message: `Permanently delete ${trashUnlocked.length} unlocked note${trashUnlocked.length > 1 ? "s" : ""}?`,
      onConfirm: async () => {
        setLoading(true);
        try {
          await Promise.all(
            trashUnlocked.map((n) =>
              deleteDoc(doc(db, "users", uid, "notes", n.id))
            )
          );
          setModalOpen(false);
          setSelectedNote(null);
        } catch (err) {
          console.error("bulk delete err", err);
          alert("Could not delete all: " + err.message);
        } finally {
          setLoading(false);
          setConfirmModal({ ...confirmModal, show: false });
        }
      }
    });
  };

  const togglePin = async (noteId, current) => {
    if (!uid || !noteId) return;
    try {
      await updateDoc(doc(db, "users", uid, "notes", noteId), {
        pinned: !current,
        updatedAt: Date.now(),
      });
    } catch (err) {
      console.error("pin err", err);
    }
  };

  const lockNote = async (noteId, password) => {
    if (!uid || !noteId) return;
    try {
      const hash = await sha256Hex(password);
      await updateDoc(doc(db, "users", uid, "notes", noteId), {
        lockHash: hash,
        updatedAt: Date.now(),
      });
      alert("Note locked.");
    } catch (err) {
      console.error("lock err", err);
      alert("Could not lock note: " + err.message);
    }
  };

  const handleLockFromCard = (noteId) => {
    const password = window.prompt("Enter password to lock this note:");
    if (password) {
      lockNote(noteId, password);
    }
  };

  const saveNote = async (noteId, patch) => {
    if (!uid || !noteId) return;
    try {
      const updatedAt = Date.now();
      await updateDoc(doc(db, "users", uid, "notes", noteId), {
        ...patch,
        updatedAt,
      });
      setSelectedNote((prev) =>
        prev && prev.id === noteId ? { ...prev, ...patch, updatedAt } : prev
      );
    } catch (err) {
      console.error("save err", err);
      alert("Save failed: " + err.message);
    }
  };

  /* ---------- Image upload/delete ---------- */

  const uploadImage = async (noteId, file) => {
    if (!uid || !noteId || !file) return null;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid image file (JPG, PNG, GIF, or WebP)');
      return null;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB');
      return null;
    }

    try {
      // Create FormData for Cloudinary upload
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
      formData.append('folder', `users/${uid}/notes/${noteId}`);

      // Upload to Cloudinary
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: formData
        }
      );

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      const imageUrl = data.secure_url;
      const publicId = data.public_id;

      // Update note with new image
      const note = notes.find(n => n.id === noteId);
      const updatedImages = [...(note?.images || []), { url: imageUrl, publicId }];

      await updateDoc(doc(db, "users", uid, "notes", noteId), {
        images: updatedImages,
        updatedAt: Date.now(),
      });

      // Update local state
      setSelectedNote(prev =>
        prev?.id === noteId ? { ...prev, images: updatedImages, updatedAt: Date.now() } : prev
      );

      return imageUrl;
    } catch (err) {
      console.error("image upload error", err);
      alert("Failed to upload image: " + err.message);
      return null;
    }
  };

  const deleteImage = async (noteId, imageData) => {
    if (!uid || !noteId || !imageData) return;

    try {
      const note = notes.find(n => n.id === noteId);
      const updatedImages = (note?.images || []).filter(img =>
        (typeof img === 'string' ? img : img.url) !== (typeof imageData === 'string' ? imageData : imageData.url)
      );

      await updateDoc(doc(db, "users", uid, "notes", noteId), {
        images: updatedImages,
        updatedAt: Date.now(),
      });

      // Update local state
      setSelectedNote(prev =>
        prev?.id === noteId ? { ...prev, images: updatedImages } : prev
      );
    } catch (err) {
      console.error("delete image error", err);
      alert("Failed to delete image: " + err.message);
    }
  };

  /* ---------- Opening locked notes ---------- */

  const tryUnlock = async (noteId, password) => {
    const note = notes.find((n) => n.id === noteId);
    if (!note) return false;

    if (!note.lockHash) {
      setSelectedNote(note);
      setModalOpen(true);
      return true;
    }

    try {
      const hash = await sha256Hex(password);
      if (hash === note.lockHash) {
        const unlockedNote = { ...note, unlocked: true };
        setSelectedNote(unlockedNote);
        setModalOpen(true);
        return true;
      } else {
        return false;
      }
    } catch (err) {
      console.error("unlock compare err", err);
      return false;
    }
  };

  const openNote = (note) => {
    if (note.lockHash) {
      setUnlockModal({ show: true, noteId: note.id, error: "" });
    } else {
      const fresh = notes.find((n) => n.id === note.id) || note;
      setSelectedNote(fresh);
      setModalOpen(true);
    }
  };

  const handleAddFolder = (name) => {
    setFolders((s) => Array.from(new Set([...s, name])));
  };

  /* ---------- UI ---------- */

  return (
    <div className="min-h-screen bg-gray-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100 transition-colors">
      {/* Topbar */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-3 transition-colors">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/logo.png"
              alt="logo"
              className="h-9 w-9 rounded-xl shadow-sm object-cover"
            />
            <div className="leading-tight">
              <div className="font-semibold text-sm">Notes</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Beautiful note taking</div>
            </div>
          </div>

          <button
            onClick={() => createNote()}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-900 dark:bg-slate-700 text-white text-sm shadow hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
            title="New note"
          >
            <span>New Note</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* Calendar icon + modal */}
          <NoteCalendar notes={notes} onOpenNote={openNote} />

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? (
              <svg className="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            )}
          </button>

          <input
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Search notes..."
            className="w-64 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 px-3 py-2 rounded-lg text-sm dark:text-slate-100 dark:placeholder-slate-400 transition-colors"
          />

          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-400 flex items-center justify-center text-white text-sm">
              {user?.email?.[0]?.toUpperCase() || "U"}
            </div>
            <button
              onClick={() => signOut(auth)}
              className="text-sm px-3 py-1 rounded bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>

      {/* Greeting + quote banner */}
      <DashboardBanner />

      {/* Main layout */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20">
        {/* Sidebar */}
        <aside className="col-span-1 lg:col-span-3">
          <Sidebar
            folders={folders}
            activeFolder={activeFolder}
            notes={notes}
            onFolderChange={setActiveFolder}
            onAddFolder={handleAddFolder}
          />
        </aside>

        {/* Notes Grid */}
        <main className="col-span-1 lg:col-span-9">
          <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-md p-6 min-h-[70vh] transition-colors">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold">{activeFolder}</h2>
                <div className="text-sm text-slate-500 dark:text-slate-400">
                  {filteredNotes.length} note{filteredNotes.length !== 1 ? "s" : ""}
                </div>
              </div>

              <div className="flex items-center gap-3">
                {activeFolder === "Trash" && trashUnlockedCount > 0 && (
                  <button
                    onClick={deleteAllUnlockedInTrash}
                    className="px-3 py-1 rounded-md border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                  >
                    Delete all unlocked
                  </button>
                )}
                {activeFolder !== "Trash" && (
                  <button
                    onClick={() =>
                      createNote(activeFolder === "All Notes" ? null : activeFolder)
                    }
                    className="px-3 py-1 rounded-md bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-sm hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors"
                  >
                    + New note
                  </button>
                )}
              </div>
            </div>

            {loading ? (
              <div className="h-40 flex items-center justify-center text-slate-500 dark:text-slate-400">
                Loading notes...
              </div>
            ) : filteredNotes.length === 0 ? (
              <div className="h-[48vh] flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
                <img
                  src="/assets/empty-note.png"
                  alt="empty"
                  className="w-12 h-12 mb-4"
                  onError={(e) => (e.currentTarget.style.display = "none")}
                />
                <div>No notes in this folder</div>
              </div>
            ) : activeFolder === "Trash" ? (
              <TrashView
                notes={filteredNotes}
                onRestore={restoreFromTrash}
                onDelete={permanentlyDelete}
                onOpenNote={openNote}
              />
            ) : (
              <NoteGrid
                notes={sortedActiveNotes}
                onOpenNote={openNote}
                onPin={togglePin}
                onLock={handleLockFromCard}
                onDelete={moveToTrash}
              />
            )}
          </div>
        </main>
      </div>

      {/* Unlock modal (only for opening locked notes) */}
      {unlockModal.show && (
        <UnlockModal
          onClose={() =>
            setUnlockModal({ show: false, noteId: null, error: "" })
          }
          onSubmit={async (pwd) => {
            const ok = await tryUnlock(unlockModal.noteId, pwd);
            if (ok) {
              setUnlockModal({ show: false, noteId: null, error: "" });
            } else {
              setUnlockModal((s) => ({ ...s, error: "Incorrect password" }));
            }
          }}
          error={unlockModal.error}
        />
      )}

      {/* Note modal */}
      {modalOpen && selectedNote && (
        <NoteModal
          note={selectedNote}
          isTrash={activeFolder === "Trash"}
          onClose={() => {
            setModalOpen(false);
            setSelectedNote(null);
          }}
          onTrash={() => {
            if (selectedNote.lockHash) {
              setPasswordModal({
                show: true,
                title: "This note is locked. Enter password to delete.",
                noteId: selectedNote.id,
                password: "",
                onConfirm: (pwd) => moveToTrashWithPassword(selectedNote.id, pwd),
              });
            } else {
              moveToTrashWithPassword(selectedNote.id, null);
            }
          }}
          onRestore={() => restoreFromTrash(selectedNote.id)}
          onSave={(noteId, patch) => saveNote(noteId, patch)}
          onDelete={() => {
            if (selectedNote.lockHash) {
              setPasswordModal({
                show: true,
                title: "This note is locked. Enter password to delete.",
                noteId: selectedNote.id,
                password: "",
                onConfirm: (pwd) => permanentlyDeleteWithPassword(selectedNote.id, pwd),
              });
            } else {
              permanentlyDeleteWithPassword(selectedNote.id, null);
            }
          }}
          onPin={() => togglePin(selectedNote.id, !!selectedNote.pinned)}
          onLock={(password) => lockNote(selectedNote.id, password)}
          onUploadImage={uploadImage}
          onDeleteImage={deleteImage}
        />
      )}

      {/* Password Modal for Chrome compatibility */}
      <PasswordModal
        show={passwordModal.show}
        title={passwordModal.title}
        password={passwordModal.password}
        onCancel={() => setPasswordModal({ ...passwordModal, show: false, password: "" })}
        onConfirm={() => {
          if (passwordModal.onConfirm) {
            passwordModal.onConfirm(passwordModal.password);
          }
          setPasswordModal({ ...passwordModal, show: false, password: "" });
        }}
        onChange={(val) => setPasswordModal({ ...passwordModal, password: val })}
      />

      {/* Confirm Modal for bulk actions */}
      <ConfirmModal
        show={confirmModal.show}
        title={confirmModal.title}
        message={confirmModal.message}
        onCancel={() => setConfirmModal({ ...confirmModal, show: false })}
        onConfirm={confirmModal.onConfirm}
      />
    </div>
  );
}
