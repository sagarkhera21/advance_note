// src/pages/Auth.jsx
import React, { useState } from "react";
import { auth, signInWithGoogle } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";

export default function AuthPage({ initialMode = "signup", onCancel }) {
  const [mode, setMode] = useState(initialMode); // 'signup' or 'login'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      if (mode === "signup") {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      // on success, onAuthStateChanged in App will handle routing
    } catch (error) {
      // Friendlier messages for common errors
      if (error.code === "auth/weak-password") setErr("Password should be at least 6 characters.");
      else if (error.code === "auth/email-already-in-use") setErr("Email already in use. Try logging in.");
      else if (error.code === "auth/wrong-password") setErr("Wrong password. Try again.");
      else if (error.code === "auth/user-not-found") setErr("No account found with this email.");
      else setErr(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setErr("");
    setLoading(true);
    try {
      await signInWithGoogle();
      // success → onAuthStateChanged will run
    } catch (error) {
      setErr(error.message || "Google sign-in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-start md:items-center justify-center bg-gradient-to-b from-white to-pink-50 px-4 py-12">
      <div className="w-full max-w-lg bg-white rounded-2xl p-8 shadow-xl border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-extrabold">
              {mode === "signup" ? "Create your account" : "Welcome back"}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {mode === "signup"
                ? "Start taking beautiful notes — it’s free."
                : "Sign in to continue to your notes."}
            </p>
          </div>

          {onCancel ? (
            <button
              onClick={onCancel}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Back
            </button>
          ) : null}
        </div>

        <form className="space-y-4" onSubmit={submit}>
          <label className="block text-sm">
            <span className="text-slate-600">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-200"
              placeholder="you@company.com"
            />
          </label>

          <label className="block text-sm">
            <span className="text-slate-600">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-200"
              placeholder="••••••••"
            />
          </label>

          {err && <div className="text-sm text-red-600">{err}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold shadow hover:opacity-95 disabled:opacity-60"
          >
            {loading ? "Please wait..." : mode === "signup" ? "Sign up — it's free" : "Log in"}
          </button>
        </form>

        <div className="my-4 flex items-center gap-4">
          <div className="flex-1 h-px bg-gray-100" />
          <div className="text-sm text-slate-400">or continue with</div>
          <div className="flex-1 h-px bg-gray-100" />
        </div>

        <div className="grid grid-cols-1 gap-3">
          <button
            onClick={handleGoogle}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-3 rounded-lg border border-gray-200 py-2 hover:bg-gray-50 disabled:opacity-60"
          >
            <svg width="18" height="18" viewBox="0 0 533.5 544.3" xmlns="http://www.w3.org/2000/svg" className="inline-block">
              <path d="M533.5 278.4c0-17.4-1.6-34.1-4.7-50.4H272v95.4h147.4c-6.3 34.4-25 63.6-53.6 83v68h86.5c50.6-46.6 81.2-115.3 81.2-196z" fill="#4285F4"/>
              <path d="M272 544.3c72.6 0 133.6-24.1 178.2-65.4l-86.5-68c-24 16.1-54.6 25.7-91.7 25.7-70.6 0-130.4-47.6-151.8-111.6H25.6v69.9C69.9 484.8 166.3 544.3 272 544.3z" fill="#34A853"/>
              <path d="M120.2 325.3c-10.6-31.6-10.6-65.7 0-97.3V158.1H25.6C-2.6 208.4-15.2 266.8 2.6 320.4l117.6 4.9z" fill="#FBBC05"/>
              <path d="M272 108.8c39.5 0 75 13.6 102.9 40.1l77.1-77.1C397.3 24.2 336.3 0 272 0 166.3 0 69.9 59.5 25.6 158.1l94.6 69.9c21.4-64 81.2-111.6 151.8-111.6z" fill="#EA4335"/>
            </svg>
            <span className="text-sm font-medium">Continue with Google</span>
          </button>

          {/* Optional: Add more social buttons (GitHub etc.) */}
        </div>

        <div className="mt-6 text-center text-sm text-gray-600">
          {mode === "signup" ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            onClick={() => { setErr(""); setMode(mode === "signup" ? "login" : "signup"); }}
            className="text-purple-600 font-semibold ml-1"
          >
            {mode === "signup" ? "Log in" : "Sign up"}
          </button>
        </div>

        <p className="mt-4 text-xs text-center text-gray-400">
          By continuing you agree to our <span className="underline">Terms</span> and <span className="underline">Privacy</span>.
        </p>
      </div>
    </div>
  );
}
