// src/pages/AuthPage.jsx
import { useState } from "react";
import Login from "../components/Login";
import Register from "../components/Register";
import "../components/Auth.css";

export default function AuthPage() {
  const [view, setView] = useState("login");
  const goApp = () => (window.location.href = "/");

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <h1 className="auth-title">
          <span role="img" aria-label="lock">🔐</span>
          {view === "login" ? "Login" : "Register"}
        </h1>

        {view === "login" ? (
          <Login onSuccess={goApp} onSwitch={() => setView("register")} />
        ) : (
          <Register onSuccess={goApp} onSwitch={() => setView("login")} />
        )}
      </div>
    </div>
  );
}
