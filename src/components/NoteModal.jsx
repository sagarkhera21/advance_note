// src/components/NoteModal.jsx
import React, { useState, useEffect } from 'react';
import { NOTE_COLORS } from '../constants';

export default function NoteModal({
    note,
    isTrash,
    onClose,
    onTrash,
    onRestore,
    onSave,
    onDelete,
    onPin,
    onLock,
    onUploadImage,
    onDeleteImage,
}) {
    const [editing, setEditing] = useState(!note.lockHash);
    const [title, setTitle] = useState(note.title || "");
    const [content, setContent] = useState(note.content || "");
    const [lockPwd, setLockPwd] = useState("");
    const [uploading, setUploading] = useState(false);
    const [selectedColor, setSelectedColor] = useState(note.color || 'amber');
    const [lightboxImage, setLightboxImage] = useState(null);

    // Only reset form fields when opening a different note (note.id changes)
    useEffect(() => {
        setTitle(note.title || "");
        setContent(note.content || "");
        setSelectedColor(note.color || 'amber');
        if (note.unlocked) {
            setEditing(true);
        } else {
            setEditing(!note.lockHash);
        }
    }, [note.id]);

    const save = async () => {
        await onSave(note.id, { title, content, color: selectedColor });
        setEditing(false);
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        await onUploadImage(note.id, file);
        setUploading(false);
    };

    const handleLock = async () => {
        if (!lockPwd) {
            alert("Enter a password");
            return;
        }
        await onLock(lockPwd);
        setLockPwd("");
    };

    // Calculate word and character count
    const wordCount = content.trim().split(/\s+/).filter(word => word.length > 0).length;
    const charCount = content.length;

    return (
        <div className="fixed inset-0 z-50 flex items-start md:items-center justify-center">
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className="relative w-[min(980px,96%)] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden transition-colors">
                {/* Header */}
                <div className="px-6 py-4 flex items-center justify-between border-b border-gray-200 dark:border-slate-700">
                    <div /> {/* keeps right controls aligned */}

                    <div className="flex items-center gap-3">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onPin();
                            }}
                            title="Pin/unpin"
                            className="p-2 rounded-md hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                        >
                            📌
                        </button>

                        {!isTrash && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (window.confirm("Move this note to Trash?")) onTrash();
                                }}
                                title="Delete"
                                className="p-2 rounded-md text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                            >
                                🗑
                            </button>
                        )}

                        {isTrash && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (window.confirm("Permanently delete this note?")) onDelete();
                                }}
                                title="Delete forever"
                                className="p-2 rounded-md text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                            >
                                🗑🗑
                            </button>
                        )}

                        <button
                            onClick={onClose}
                            className="text-slate-500 dark:text-slate-400 px-3 py-1 rounded hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    <input
                        className="w-full text-lg md:text-xl font-bold rounded-lg px-4 py-3 border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-700 dark:text-slate-100 transition-colors"
                        placeholder="Untitled Note"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        disabled={!editing && !!note.lockHash && !isTrash}
                    />

                    {/* Color Picker */}
                    {!isTrash && (
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-slate-600 dark:text-slate-400">Color:</span>
                            <div className="flex gap-2">
                                {Object.entries(NOTE_COLORS).map(([colorKey, colorVal]) => (
                                    <button
                                        key={colorKey}
                                        onClick={() => setSelectedColor(colorKey)}
                                        className={`w-7 h-7 rounded-full ${colorVal.dot} transition-all ${selectedColor === colorKey
                                                ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-slate-500 scale-110'
                                                : 'hover:scale-105 opacity-70 hover:opacity-100'
                                            }`}
                                        title={colorVal.name}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Image Upload Button - Shows for unlocked notes */}
                    {!isTrash && (!note.lockHash || note.unlocked) && (
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-600 dark:text-slate-400">Images:</span>
                            <label className="px-3 py-1.5 rounded-md bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 text-sm cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors">
                                {uploading ? 'Uploading...' : '+ Upload Image'}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    disabled={uploading}
                                    className="hidden"
                                />
                            </label>
                        </div>
                    )}

                    {/* Image Gallery - Shows for all notes (even locked ones) */}
                    {!isTrash && note.images && note.images.length > 0 && (
                        <div>
                            {note.lockHash && <div className="text-sm text-slate-600 dark:text-slate-400 mb-2">Images:</div>}
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {note.images.map((img, idx) => {
                                    // Handle both old format (string) and new format (object with url and publicId)
                                    const imageUrl = typeof img === 'string' ? img : img.url;
                                    return (
                                        <div key={idx} className="relative group">
                                            <img
                                                src={imageUrl}
                                                alt={`Note image ${idx + 1}`}
                                                onClick={() => setLightboxImage(imageUrl)}
                                                className="w-full h-32 object-cover rounded-lg border border-gray-200 dark:border-slate-600 cursor-pointer hover:opacity-90 transition-opacity"
                                            />
                                            {!note.lockHash && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onDeleteImage(note.id, img);
                                                    }}
                                                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                                                    title="Delete image"
                                                >
                                                    ✕
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <div className="flex items-center justify-between">
                        {!isTrash && (
                            <>
                                {note.lockHash ? (
                                    <div className="text-sm px-3 py-2 rounded bg-slate-50 dark:bg-slate-700">
                                        🔒 Locked
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="password"
                                            placeholder="Lock password"
                                            value={lockPwd}
                                            onChange={(e) => setLockPwd(e.target.value)}
                                            className="px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-md text-sm bg-white dark:bg-slate-700 dark:text-slate-100 transition-colors"
                                        />
                                        <button
                                            onClick={handleLock}
                                            className="px-3 py-2 rounded-md bg-yellow-400 dark:bg-yellow-600 text-slate-900 dark:text-white text-sm hover:bg-yellow-500 dark:hover:bg-yellow-700 transition-colors"
                                        >
                                            Lock
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    <div>
                        {note.lockHash && !note.unlocked && !isTrash ? (
                            <div className="rounded-md border border-dashed border-slate-200 dark:border-slate-700 p-8 text-center text-slate-500 dark:text-slate-400">
                                This note is locked. Unlock to view or edit.
                            </div>
                        ) : (
                            <div className="relative">
                                <textarea
                                    placeholder="Start writing..."
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    disabled={!editing && !!note.lockHash && !isTrash}
                                    className="w-full min-h-[340px] rounded-lg border border-gray-200 dark:border-slate-600 px-4 py-6 text-slate-800 dark:text-slate-100 bg-gray-50 dark:bg-slate-700 resize-none transition-colors"
                                />

                                {/* Stylish Word/Character Count */}
                                <div className="absolute bottom-3 left-3 flex items-center gap-2">
                                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs font-medium shadow-lg">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                        <span>{wordCount}</span>
                                        <span className="opacity-75">word{wordCount !== 1 ? 's' : ''}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-medium shadow-lg">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                                        </svg>
                                        <span>{charCount}</span>
                                        <span className="opacity-75">char{charCount !== 1 ? 's' : ''}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="px-6 py-4 border-t border-gray-200 dark:border-slate-700 flex items-center justify-end gap-3">
                    {!note.lockHash && !isTrash && !editing && (
                        <button
                            onClick={() => setEditing(true)}
                            className="px-4 py-2 rounded-md bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                        >
                            Edit
                        </button>
                    )}

                    {editing && (
                        <>
                            <button
                                onClick={() => {
                                    setEditing(false);
                                    setTitle(note.title || "");
                                    setContent(note.content || "");
                                }}
                                className="px-4 py-2 rounded-md border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={save}
                                className="px-4 py-2 rounded-md bg-slate-900 dark:bg-slate-700 text-white hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
                            >
                                Save
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Image Lightbox */}
            {lightboxImage && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm"
                    onClick={() => setLightboxImage(null)}
                >
                    <button
                        onClick={() => setLightboxImage(null)}
                        className="absolute top-4 right-4 text-white text-3xl w-10 h-10 flex items-center justify-center hover:bg-white/20 rounded-full transition-colors"
                    >
                        ✕
                    </button>
                    <img
                        src={lightboxImage}
                        alt="Full size"
                        className="max-w-[90vw] max-h-[90vh] object-contain"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}
        </div>
    );
}
