// src/components/DashboardBanner.jsx
import React, { useEffect, useMemo, useState } from "react";

/* ---------- Offline fallback quotes ---------- */
const FALLBACK_QUOTES = [
 
  { text: "Focus on progress, not perfection.", author: "Tony Rohn" },
  { text: "You become what you repeat.", author: "James Clear" },
  { text: "Discipline equals freedom.", author: "Jocko Willink" },
  { text: "Success is the sum of small efforts.", author: "R. Collier" },
  { text: "Dream big. Start small. Act now.", author: "Robin Sharma" },

  // Added new ones ↓↓↓
  { text: "Stay positive. Keep learning.", author: "Notes App" },
  { text: "Don’t wish for it. Work for it.", author: "John Hardy" },
  { text: "Start where you are. Use what you have.", author: "Arthur Ashe" },
  { text: "Believe you can, and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "Success is doing ordinary things extraordinarily well.", author: "Jim Rohn" },
  { text: "Doubt kills more dreams than failure ever will.", author: "Suzy Kassem" },
  { text: "A little progress each day adds up to big results.", author: "Unknown" },
  { text: "Be stubborn about your goals.", author: "Andrew" },
  { text: "Work hard in silence, let success make the noise.", author: "Frank Ocean" },
  { text: "Every accomplishment starts with the decision to try.", author: "Gail Devers" },
  { text: "The secret to getting ahead is getting started.", author: "Mark Twain" },
  { text: "Your mindset determines your reality.", author: "Elena" },
  { text: "Keep going. You're getting there.", author: "Damon Salvatore" },
  { text: "Energy flows where focus goes.", author: "Tony Robbins" },
];

function getRandomFallbackQuote() {
  const idx = Math.floor(Math.random() * FALLBACK_QUOTES.length);
  return FALLBACK_QUOTES[idx];
}

/* Call a safe public quote API */
async function fetchQuoteFromApi() {
  const res = await fetch(
    "https://api.quotable.io/random?tags=inspirational|motivational"
  );

  if (!res.ok) {
    throw new Error("Quote API error: " + res.status);
  }

  const data = await res.json();
  return {
    text: data.content,
    author: data.author || "Unknown",
  };
}

export default function DashboardBanner() {
  const [now, setNow] = useState(new Date());
  const [quote, setQuote] = useState(getRandomFallbackQuote);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [quoteError, setQuoteError] = useState("");

  /* --- Time updater --- */
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  /* --- Greeting (no name) --- */
  const greeting = useMemo(() => {
    const hour = now.getHours();
    if (hour < 12) return "Good morning ☀️";
    if (hour < 17) return "Good afternoon 🌤️";
    if (hour < 21) return "Good evening 🌙";
    return "Good night 🌌";
  }, [now]);

  const formattedDate = useMemo(
    () =>
      now.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    [now]
  );

  const formattedTime = useMemo(
    () =>
      now.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      }),
    [now]
  );

  /* --- Quote refresh logic --- */
  const loadQuote = async () => {
    try {
      setLoadingQuote(true);
      setQuoteError("");
      const apiQuote = await fetchQuoteFromApi();
      setQuote(apiQuote);
    } catch (err) {
      console.error("Error fetching quote:", err);
    
      setQuote(getRandomFallbackQuote());
    } finally {
      setLoadingQuote(false);
    }
  };

  // load once on mount
  useEffect(() => {
    loadQuote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 mt-6">
      <div className="rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-md">
        {/* Left: greeting + date/time */}
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">{greeting}</h2>
          <p className="text-white/80 text-sm">
            {formattedDate} · {formattedTime}
          </p>
        </div>

        {/* Right: quote card */}
        <div className="bg-white/95 text-slate-900 rounded-xl px-4 py-3 shadow-inner max-w-md ml-auto flex flex-col gap-2 transition-opacity duration-300">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 tracking-wide uppercase">
              <span>✨</span>
              <span>TODAY&apos;S QUOTE</span>
            </div>

            <button
              onClick={loadQuote}
              disabled={loadingQuote}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-900 text-white text-xs shadow disabled:opacity-60"
            >
              <span className={loadingQuote ? "animate-spin" : ""}>🔄</span>
              {loadingQuote ? "Loading..." : "New"}
            </button>
          </div>

          <p className="mt-1 text-sm italic">
            “{quote.text}”
          </p>
          <p className="text-xs text-slate-500">— {quote.author}</p>

          {quoteError && (
            <p className="text-[11px] text-amber-600 mt-1">{quoteError}</p>
          )}
        </div>
      </div>
    </div>
  );
}
