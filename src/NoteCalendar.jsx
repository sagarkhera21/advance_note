// src/NoteCalendar.jsx
import React, { useMemo, useState } from "react";

/**
 * Calendar component:
 * - Small calendar icon in top bar
 * - Clicking opens a modal with month view
 * - Days with notes are highlighted + show count
 * - Clicking a day shows all notes for that date
 * - Clicking a note calls onOpenNote(note)
 */

export default function NoteCalendar({ notes, onOpenNote }) {
  const [open, setOpen] = useState(false);
  const [monthDate, setMonthDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  // group notes by YYYY-MM-DD (only non-deleted)
  const notesByDate = useMemo(() => {
    const map = {};
    notes
      .filter((n) => !n.deleted)
      .forEach((n) => {
        const ts = n.createdAt || n.updatedAt;
        if (!ts) return;
        const d = new Date(ts);
        if (Number.isNaN(d.getTime())) return;
        const key = d.toISOString().slice(0, 10); // yyyy-mm-dd
        if (!map[key]) map[key] = [];
        map[key].push(n);
      });
    return map;
  }, [notes]);

  // when modal opens, select today (if notes) or first date with notes
  const handleOpen = () => {
    let initial = null;
    const todayKey = new Date().toISOString().slice(0, 10);
    if (notesByDate[todayKey]) {
      initial = new Date();
    } else {
      const keys = Object.keys(notesByDate).sort();
      if (keys.length > 0) initial = new Date(keys[0]);
    }
    setSelectedDate(initial);
    setMonthDate(initial || new Date());
    setOpen(true);
  };

  const handlePrevMonth = () => {
    const d = new Date(monthDate);
    d.setMonth(d.getMonth() - 1);
    setMonthDate(d);
  };

  const handleNextMonth = () => {
    const d = new Date(monthDate);
    d.setMonth(d.getMonth() + 1);
    setMonthDate(d);
  };

  const year = monthDate.getFullYear();
  const month = monthDate.getMonth(); // 0-11

  const monthMatrix = useMemo(() => buildMonthMatrix(year, month), [year, month]);

  const selectedKey =
    selectedDate && !Number.isNaN(selectedDate.getTime())
      ? selectedDate.toISOString().slice(0, 10)
      : null;

  const notesForSelected = selectedKey ? notesByDate[selectedKey] || [] : [];

  return (
    <>
      {/* Trigger button in top bar */}
      <button
        type="button"
        onClick={handleOpen}
        className="h-9 w-9 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 text-white flex items-center justify-center shadow-sm hover:shadow-md hover:scale-[1.03] transition text-lg"
        title="Notes calendar"
      >
        📅
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* Modal */}
          <div className="relative w-[min(900px,96%)] max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/15">
                    🗓️
                  </span>
                  <span>Notes calendar</span>
                </h2>
                <p className="text-[11px] text-white/80 mt-1">
                  Tap a day to jump straight to the notes you wrote on that date.
                </p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-sm"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="p-5 flex-1 overflow-hidden flex flex-col md:flex-row gap-5 bg-slate-50/80">
              {/* Left: calendar */}
              <div className="md:w-1/2 bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col">
                {/* Month controls */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePrevMonth}
                      className="h-8 w-8 rounded-full flex items-center justify-center border border-slate-200 hover:bg-slate-50 text-sm"
                    >
                      ‹
                    </button>
                    <div className="font-medium text-sm text-slate-800">
                      {monthDate.toLocaleString("default", {
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                    <button
                      onClick={handleNextMonth}
                      className="h-8 w-8 rounded-full flex items-center justify-center border border-slate-200 hover:bg-slate-50 text-sm"
                    >
                      ›
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      const today = new Date();
                      setMonthDate(today);
                      setSelectedDate(today);
                    }}
                    className="px-3 py-1 rounded-full border border-slate-200 text-[11px] text-slate-700 hover:bg-slate-50"
                  >
                    Today
                  </button>
                </div>

                {/* Calendar grid */}
                <div className="border border-slate-100 rounded-xl p-3 bg-slate-50/70">
                  <div className="grid grid-cols-7 text-[11px] font-semibold text-slate-500 mb-2">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                      <div key={d} className="text-center">
                        {d}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-sm">
                    {monthMatrix.map((week, i) =>
                      week.map((cell, j) => {
                        if (!cell) {
                          return (
                            <div
                              key={`${i}-${j}`}
                              className="h-9 rounded-md"
                            />
                          );
                        }
                        const key = cell.toISOString().slice(0, 10);
                        const notesForDay = notesByDate[key] || [];
                        const hasNotes = notesForDay.length > 0;
                        const isSelected = selectedKey === key;
                        const isToday =
                          key === new Date().toISOString().slice(0, 10);

                        const base =
                          "h-9 flex flex-col items-center justify-center rounded-lg cursor-pointer text-xs relative";

                        let classes = "";
                        if (isSelected) {
                          classes =
                            "bg-indigo-600 text-white shadow-sm hover:bg-indigo-600";
                        } else if (hasNotes) {
                          classes =
                            "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-100";
                        } else {
                          classes =
                            "text-slate-500 hover:bg-white border border-transparent";
                        }

                        return (
                          <button
                            key={`${i}-${j}`}
                            className={base + " " + classes}
                            onClick={() => setSelectedDate(cell)}
                          >
                            <span className="font-medium">
                              {cell.getDate()}
                            </span>

                            {/* small count pill if notes */}
                            {hasNotes && (
                              <span className="mt-0.5 text-[9px] px-1.5 py-[1px] rounded-full bg-white/80 text-indigo-700">
                                {notesForDay.length}
                              </span>
                            )}

                            {/* dot for today */}
                            {isToday && (
                              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-white" />
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                <p className="mt-3 text-[11px] text-slate-500">
                  <span className="inline-block w-2 h-2 rounded-full bg-indigo-400 mr-1 align-middle" />
                  Days with notes are highlighted · number = notes that day
                </p>
              </div>

              {/* Right: notes list */}
              <div className="md:w-1/2 bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col overflow-hidden">
                <div className="mb-2">
                  {selectedDate ? (
                    <div className="text-xs font-medium text-slate-700">
                      Notes on{" "}
                      {selectedDate.toLocaleDateString(undefined, {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500">
                      Pick a day on the calendar to see its notes.
                    </div>
                  )}
                  <div className="text-[11px] text-slate-400">
                    {notesForSelected.length > 0
                      ? `${notesForSelected.length} note${
                          notesForSelected.length === 1 ? "" : "s"
                        }`
                      : selectedDate
                      ? "No notes on this day."
                      : ""}
                  </div>
                </div>

                <div className="mt-2 flex-1 overflow-y-auto space-y-2 pr-1">
                  {notesForSelected.length > 0 ? (
                    notesForSelected.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          setOpen(false);
                          onOpenNote(n);
                        }}
                        className="w-full text-left bg-slate-50 hover:bg-indigo-50/70 border border-slate-100 rounded-xl px-4 py-3 transition flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between">
                          <div className="font-semibold text-sm text-slate-900 truncate">
                            {n.title || "Untitled Note"}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                            {n.lockHash && <span>🔒</span>}
                            {n.updatedAt &&
                              new Date(n.updatedAt).toLocaleTimeString([], {
                                hour: "numeric",
                                minute: "2-digit",
                              })}
                          </div>
                        </div>
                        <div className="text-xs text-slate-600 line-clamp-2">
                          {n.content || (
                            <span className="text-slate-400">No content</span>
                          )}
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-slate-400">
                      {selectedDate
                        ? "No notes written on this date."
                        : "Choose a date to preview your notes here."}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------- helpers ---------- */

function buildMonthMatrix(year, month) {
  const firstDay = new Date(year, month, 1);
  const firstWeekday = firstDay.getDay(); // 0-6
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const matrix = [];
  let week = new Array(7).fill(null);

  // leading blanks
  let dayCounter = 1;
  for (let i = firstWeekday; i < 7; i++) {
    week[i] = new Date(year, month, dayCounter++);
  }
  matrix.push(week);

  // rest of the days
  while (dayCounter <= daysInMonth) {
    week = new Array(7).fill(null);
    for (let i = 0; i < 7 && dayCounter <= daysInMonth; i++) {
      week[i] = new Date(year, month, dayCounter++);
    }
    matrix.push(week);
  }

  return matrix;
}
