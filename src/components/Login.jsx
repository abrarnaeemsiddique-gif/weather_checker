
// src/components/Login.jsx
import { useState } from "react";
import axios from "axios";

export default function Login({ onSuccess, onSwitch }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await axios.post("/api/login", { email, password });
      const { token, user } = res.data || {};
      if (!token) throw new Error("No token from server");
      localStorage.setItem("token", token);
      if (user) localStorage.setItem("user", JSON.stringify(user));
      onSuccess?.();
    } catch (e) {
      setErr(e.response?.data?.error || e.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="auth-form">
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
          autoComplete="current-password"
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

      <button type="submit" className="auth-btn" disabled={loading}>
        {loading ? "Logging in…" : "Login"}
      </button>

      {err && <div className="auth-error">{err}</div>}

      <div className="auth-switch">
        Don’t have an account?{" "}
        <button type="button" className="auth-link" onClick={onSwitch}>
          Register
        </button>
      </div>
    </form>
  );
}
