import React, { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import { ThemeProvider } from "./ThemeContext";

import { Landing } from "./components/AllComponents";
import AuthPage from "./pages/Auth";
import Home from "./Home";

export default function App() {
  const [user, setUser] = useState(null);
  const [init, setInit] = useState(true);

  // simple route state: "landing" | "auth" | "home"
  const [route, setRoute] = useState("landing");
  const [authMode, setAuthMode] = useState("signup"); // or "login"

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setInit(false);
      if (u) setRoute("home"); // automatically go to home when signed in
      else setRoute((r) => (r === "home" ? "landing" : r));
    });
    return () => unsub();
  }, []);

  if (init) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  // navigation handlers
  const openAuth = (mode = "signup") => {
    setAuthMode(mode);
    setRoute("auth");
  };

  const backToLanding = () => setRoute("landing");

  return (
    <ThemeProvider>
      {route === "landing" && <Landing onSignIn={() => openAuth("login")} onSignUp={() => openAuth("signup")} />}

      {route === "auth" && (
        <AuthPage
          initialMode={authMode}
          onCancel={backToLanding}
        // Auth will also cause onAuthStateChanged to fire, which routes to home automatically
        />
      )}

      {route === "home" && user && <Home user={user} onSignOut={() => auth.signOut()} />}
    </ThemeProvider>
  );
}
