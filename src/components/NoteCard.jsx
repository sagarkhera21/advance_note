// src/components/NoteCard.jsx
import React from 'react';
import { NOTE_COLORS } from '../constants';

export default function NoteCard({ note, onOpen, onPin, onLock, onDelete }) {
    const noteColor = NOTE_COLORS[note.color || 'amber'];

    return (
        <div
            className={`p-4 rounded-lg border ${noteColor.border} ${noteColor.bg} cursor-pointer hover:shadow dark:hover:shadow-slate-700/50 transition-all`}
            onClick={() => onOpen(note)}
        >
            <div className="flex items-start justify-between">
                <h3 className="font-semibold flex items-start gap-2">
                    <span className="break-words flex-1">{note.title || "Untitled Note"}</span>
                    {note.lockHash && <span title="Locked" className="flex-shrink-0">🔒</span>}
                </h3>
                <div
                    className="flex gap-2"
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        onClick={() => onPin(note.id, !!note.pinned)}
                        title={note.pinned ? "Unpin" : "Pin"}
                        className={`p-1 rounded transition-colors ${note.pinned
                                ? "bg-yellow-300 dark:bg-yellow-600"
                                : "hover:bg-gray-100 dark:hover:bg-slate-700"
                            }`}
                    >
                        📌
                    </button>

                    <button
                        onClick={() =>
                            note.lockHash
                                ? window.alert("This note is locked. Use the card to open/unlock it.")
                                : onLock(note.id)
                        }
                        title={note.lockHash ? "Locked" : "Lock"}
                        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                    >
                        {note.lockHash ? "🔒" : "🔓"}
                    </button>

                    <button
                        onClick={() => onDelete(note.id, note.lockHash)}
                        title="Delete"
                        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                    >
                        🗑
                    </button>
                </div>
            </div>

            <div
                className="mt-3 text-sm text-slate-700 dark:text-slate-300 min-h-[60px] break-words"
                style={{
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                    whiteSpace: "pre-wrap",
                }}
            >
                {note.lockHash ? (
                    <em className="text-slate-400 dark:text-slate-500">Locked note</em>
                ) : note.content ? (
                    <div
                        style={{
                            wordBreak: "break-all",
                            overflowWrap: "anywhere",
                        }}
                    >
                        {note.content}
                    </div>
                ) : (
                    <span className="text-slate-400 dark:text-slate-500">No content</span>
                )}
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <div className="px-2 py-1 rounded-full bg-white/60 dark:bg-slate-700/60 text-xs">
                    you
                </div>
                <div>
                    {note.updatedAt
                        ? new Date(note.updatedAt).toLocaleTimeString([], {
                            hour: "numeric",
                            minute: "2-digit",
                        })
                        : ""}
                </div>
            </div>
        </div>
    );
}
