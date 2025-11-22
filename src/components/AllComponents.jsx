import React from "react";

/* ---------- Header ---------- */
function Header({ onSignIn, onSignUp }) {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between">
        <a href="#" className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 p-[6px] shadow-sm flex items-center justify-center">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none">
              <rect x="4" y="4" width="16" height="16" rx="4" fill="currentColor" />
            </svg>
          </div>
          <div className="leading-tight">
            <p className="text-m font-semibold text-slate-900">Notes</p>
            <p className="text-[11px] text-slate-500">Beautiful note taking</p>
          </div>
        </a>

        <div className="flex items-center gap-3">
          <button
            onClick={onSignIn}
            className="hidden sm:inline-flex items-center text-s font-medium text-slate-600 hover:text-slate-900 px-3 py-2 rounded-full transition"
          >
            Log In
          </button>

          <button
            onClick={onSignUp}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white text-xs sm:text-sm font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition"
          >
            Sign Up Free
          </button>
        </div>
      </div>
    </header>
  );
}

/* ---------- Hero Section ---------- */
function Hero() {
  return (
    <section className="bg-gradient-to-b from-[#f7f3ff] via-white to-[#f5f7ff]">
      <div className="max-w-6xl mx-auto px-5 pt-14 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        
        {/* Left Side */}
        <div className="lg:col-span-6">
          

          <h1 className="mt-5 text-[2.7rem] font-extrabold leading-tight tracking-tight text-slate-900">
            Your thoughts,{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-500">
              beautifully organized
            </span>{" "}
            in one place
          </h1>

          <p className="mt-4 text-base text-slate-500 max-w-xl">
            Capture ideas, organize projects, and stay focused. Notes is fast, private, and feels fun every single day.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#get-started"
              className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:scale-[1.02] transition"
            >
              Get Started Free
            </a>

            <a
              href="#learn-more"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 transition"
            >
              Watch how it works
            </a>
          </div>

          <div className="mt-6 flex gap-4 text-[11px] text-slate-500 flex-wrap">
            <Pill text="Private by default" />
            <Pill text="Sync across devices" />
            {/* <Pill text="Collaborate in real time" /> */}
          </div>

          <div className="mt-7 flex items-center gap-4">
            <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-sm border border-slate-100">
              <StarIcon />
              <div className="leading-tight">
                <p className="text-xs font-semibold text-slate-900">4.9/5 rating</p>
                <p className="text-[11px] text-slate-500">10k+ people already using Notes</p>
              </div>
            </div>

            <div className="flex items-center">
              <Avatar src="https://i.pravatar.cc/100?img=12" />
              <Avatar src="https://i.pravatar.cc/100?img=32" className="-ml-3" />
              <Avatar src="https://i.pravatar.cc/100?img=47" className="-ml-3" />
            </div>
          </div>
        </div>

        {/* Right Side Mock Browser */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <div className="w-full max-w-[500px] rounded-[26px] bg-white shadow-[0_26px_80px_rgba(15,23,42,0.10)] border border-slate-100 overflow-hidden">

            <div className="h-10 px-4 flex items-center justify-between bg-slate-900 text-[11px] text-slate-200">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>
              <span>notes.app · Live preview</span>
              <span className="w-8" />
            </div>

            <div className="bg-slate-50 p-4">
              <div className="rounded-2xl bg-white p-4 h-[300px] flex items-center justify-center border border-slate-100">
                <img
                  src="/assets/mock-browser.png"
                  alt="notes ui preview"
                  className="w-full h-full rounded-xl object-cover"
                />
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}

/* ---------- Pills & Icons ---------- */
function Pill({ text }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 shadow-sm border border-slate-100">
      <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
      {text}
    </span>
  );
}

function Avatar({ src, className = "" }) {
  return (
    <img
      src={src}
      alt="user"
      className={`h-8 w-8 rounded-full border-2 border-white shadow-sm object-cover ${className}`}
    />
  );
}

function StarIcon() {
  return (
    <svg className="w-4 h-4 text-amber-400" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3.5l2.36 4.78 5.28.77-3.82 3.72.9 5.3L12 15.9 7.28 18.1l.9-5.3-3.82-3.72 5.28-.77L12 3.5z"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

/* ---------- Features Section ---------- */
const features = [
  { title: "Cloud Sync", desc: "Access your notes anywhere — always up to date.", icon: CloudIcon },
  { title: "Beautiful Design", desc: "Minimal UI with delightful details.", icon: DesignIcon },
  { title: "Secure & Private", desc: "Local locks and optional encryption.", icon: LockIcon },
  { title: "Instant Search", desc: "Find anything instantly across all notes.", icon: SearchIcon },
  { title: "Smart Organization", desc: "Tags, folders, and pinning — everything tidy.", icon: FolderIcon },
  { title: "Lightning Fast", desc: "Optimized typing, saving, and switching.", icon: BoltIcon },
];

function Features() {
  return (
    <section id="learn-more" className="py-16 bg-gradient-to-b from-[#f5f7ff] to-white">
      <div className="max-w-6xl mx-auto px-5">

        <div className="text-center">
          <h3 className="text-2xl font-semibold text-slate-900">Everything you need to stay organized</h3>
          <p className="mt-2 text-sm text-slate-500">
            Notes combines tasks, ideas, and projects into a clean workspace.
          </p>
        </div>

        <div className="mt-10 rounded-3xl bg-white shadow-[0_26px_60px_rgba(15,23,42,0.06)] border border-slate-100 p-6 sm:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, idx) => (
              <article
                key={idx}
                className="rounded-2xl border border-slate-100 bg-slate-50/40 px-4 py-4 hover:border-purple-200 transition"
              >
                <div className="flex items-start gap-3">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-50 to-pink-50">
                    <f.icon />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">{f.title}</h4>
                    <p className="mt-1.5 text-xs text-slate-500">{f.desc}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- CTA Section ---------- */
function CTA() {
  return (
    <section id="get-started" className="pb-16">
      <div className="max-w-6xl mx-auto px-5">
        <div className="rounded-[28px] bg-gradient-to-r from-purple-700 via-fuchsia-500 to-pink-500 px-8 py-10 shadow-[0_30px_80px_rgba(147,51,234,0.45)] text-white">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="max-w-xl">
              <h3 className="text-2xl font-semibold">Ready to get organized in minutes?</h3>
              <p className="mt-2 text-sm text-fuchsia-100">
                Create your first note and organize your week — no clutter, no setup.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <a
                href="#"
                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-purple-700 hover:bg-slate-50 transition"
              >
                Start Taking Notes Now
              </a>
            
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */
function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white">
      <div className="max-w-6xl mx-auto px-5 py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">

        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 p-[6px] flex items-center justify-center shadow-sm">
            <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none">
              <rect x="4" y="4" width="16" height="16" rx="4" fill="currentColor" />
            </svg>
          </div>

          <div className="leading-tight">
            <p className="text-xs font-semibold text-slate-900">Notes</p>
            <p className="text-[11px] text-slate-500">Simple, private, delightful.</p>
            <p className="mt-1 text-[11px] text-slate-400">© 2025 Notes. Built with ❤️ for creators.</p>
          </div>
        </div>

        <div className="flex flex-col items-start md:items-end gap-3 text-[11px]">
          <nav className="flex flex-wrap gap-4 text-slate-500">
            <a href="#" className="hover:text-slate-900 transition">Privacy</a>
            <a href="#" className="hover:text-slate-900 transition">Terms</a>
            <a href="#" className="hover:text-slate-900 transition">Contact</a>
            <a href="#" className="hover:text-slate-900 transition">Changelog</a>
          </nav>
          <p className="text-slate-400">Made for modern browsers · Works great on mobile</p>
        </div>

      </div>
    </footer>
  );
}

/* ---------- SVG Icons ---------- */
function CloudIcon() {
  return (
    <svg className="w-4 h-4 text-purple-500" viewBox="0 0 24 24" fill="none">
      <path d="M20 18.5H7.5A4.5 4.5 0 0 1 7 9.5 5 5 0 1 1 18.5 10H20" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
function DesignIcon() {
  return (
    <svg className="w-4 h-4 text-pink-500" viewBox="0 0 24 24" fill="none">
      <path d="M12 20l8-8-8-8-8 8 8 8z" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg className="w-4 h-4 text-indigo-500" viewBox="0 0 24 24" fill="none">
      <rect x="4" y="11" width="16" height="9" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 11V8a4 4 0 1 1 8 0v3" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg className="w-4 h-4 text-sky-500" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="4.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M21 21l-4.2-4.2" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
function FolderIcon() {
  return (
    <svg className="w-4 h-4 text-amber-500" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 7h4l2 2h12v8.5A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5V7z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}
function BoltIcon() {
  return (
    <svg className="w-4 h-4 text-yellow-500" viewBox="0 0 24 24" fill="none">
      <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

/* ---------- Export ---------- */
export function Landing({ onSignIn = () => {}, onSignUp = () => {} }) {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Header onSignIn={onSignIn} onSignUp={onSignUp} />
      <main>
        <Hero />
        <Features />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
