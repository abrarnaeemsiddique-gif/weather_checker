// src/components/Register.jsx
// src/components/Register.jsx
import { useState } from "react";
import axios from "axios";

export default function Register({ onSuccess, onSwitch }) {
  const [username, setUsername] = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [show, setShow]         = useState(false);
  const [err, setErr]           = useState("");
  const [loading, setLoading]   = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    if (password.length < 6) return setErr("Password must be at least 6 characters");
    if (password !== confirm) return setErr("Passwords do not match");
    setLoading(true);
    try {
      const res = await axios.post("/api/register", {
        username: username.trim(),
        email: email.trim(),
        password,
      });
      const { token, user } = res.data || {};
      if (!token) throw new Error("No token from server");
      localStorage.setItem("token", token);
      if (user) localStorage.setItem("user", JSON.stringify(user));
      onSuccess?.();
    } catch (e) {
      setErr(e.response?.data?.error || e.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="auth-form">
      <input
        className="auth-input"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        autoComplete="username"
        required
      />

      <input
        className="auth-input"
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        required
      />

      <div className="auth-row">
        <input
          className="auth-input"
          style={{ flex: 1 }}
          type={show ? "text" : "password"}
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
        />
        <button
          type="button"
          className="auth-ghost"
          onClick={() => setShow((s) => !s)}
          aria-label="Toggle password visibility"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>

      <input
        className="auth-input"
        type={show ? "text" : "password"}
        placeholder="Confirm password"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        autoComplete="new-password"
        required
      />

      <button type="submit" className="auth-btn" disabled={loading}>
        {loading ? "Creating…" : "Create account"}
      </button>

      {err && <div className="auth-error">{err}</div>}

      <div className="auth-switch">
        Already have an account?{" "}
        <button type="button" className="auth-link" onClick={onSwitch}>
          Login
        </button>
      </div>
    </form>
  );
}
