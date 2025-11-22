// src/components/TrashView.jsx
import React from 'react';

export default function TrashView({ notes, onRestore, onDelete, onOpenNote }) {
    return (
        <div className="space-y-4">
            {notes.map((n) => (
                <div
                    key={n.id}
                    className="p-4 rounded-lg border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-700/50 flex items-start justify-between transition-colors"
                >
                    <div
                        className="flex-1 cursor-pointer"
                        onClick={() => onOpenNote(n)}
                    >
                        <h3 className="font-semibold flex items-start gap-2">
                            <span className="break-words flex-1">{n.title || "Untitled Note"}</span>
                            {n.lockHash ? (
                                <span title="Locked" className="flex-shrink-0">🔒</span>
                            ) : (
                                <span title="Unlocked" className="flex-shrink-0">🔓</span>
                            )}
                        </h3>

                        <div
                            className="text-sm text-slate-600 dark:text-slate-300 mt-2 break-words"
                            style={{
                                display: "-webkit-box",
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                whiteSpace: "pre-wrap",
                                wordBreak: "break-all",
                                overflowWrap: "anywhere",
                            }}
                        >
                            {n.content ? n.content : <em>No content</em>}
                        </div>

                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                            Deleted:{" "}
                            {n.deletedAt
                                ? new Date(n.deletedAt).toLocaleString()
                                : "—"}
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 ml-4">
                        <button
                            onClick={() => onRestore(n.id)}
                            className="px-3 py-1 rounded-md bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800 text-sm hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors"
                        >
                            Restore
                        </button>
                        <button
                            onClick={() => onDelete(n.id, n.lockHash)}
                            className="px-3 py-1 rounded-md bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 text-sm hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
                        >
                            Delete forever
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
