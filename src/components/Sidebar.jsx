// src/components/Sidebar.jsx
import React from 'react';

export default function Sidebar({ folders, activeFolder, notes, onFolderChange, onAddFolder }) {
    const getFolderCount = (folder) => {
        if (folder === "All Notes") {
            return notes.filter((n) => !n.deleted).length;
        } else if (folder === "Trash") {
            return notes.filter((n) => n.deleted).length;
        } else {
            return notes.filter((n) => n.folder === folder && !n.deleted).length;
        }
    };

    return (
        <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-md p-4 h-auto lg:h-[70vh] sticky top-4 transition-colors">
            <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold">Folders</h4>
                <button
                    onClick={() => {
                        const name = window.prompt("New folder name");
                        if (name) {
                            onAddFolder(name);
                        }
                    }}
                    className="text-lg font-bold text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
                >
                    +
                </button>
            </div>

            <nav className="space-y-2 text-sm">
                {folders.map((f) => (
                    <div
                        key={f}
                        onClick={() => onFolderChange(f)}
                        className={`px-3 py-2 rounded-md cursor-pointer flex items-center justify-between transition-colors ${activeFolder === f
                                ? "bg-blue-500 text-white"
                                : "hover:bg-gray-50 dark:hover:bg-slate-700"
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <svg
                                className={`w-4 h-4 ${activeFolder === f ? "text-white" : "text-slate-400 dark:text-slate-500"}`}
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                            >
                                <path strokeWidth="1.5" d="M3 7h18v13H3z" />
                            </svg>
                            <span>{f}</span>
                        </div>
                        <div className="text-xs opacity-70">
                            {getFolderCount(f)}
                        </div>
                    </div>
                ))}
            </nav>
        </div>
    );
}
