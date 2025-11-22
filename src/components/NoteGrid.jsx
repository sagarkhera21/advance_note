// src/components/NoteGrid.jsx
import React from 'react';
import NoteCard from './NoteCard';

export default function NoteGrid({ notes, onOpenNote, onPin, onLock, onDelete }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {notes.map((note) => (
                <NoteCard
                    key={note.id}
                    note={note}
                    onOpen={onOpenNote}
                    onPin={onPin}
                    onLock={onLock}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
}
