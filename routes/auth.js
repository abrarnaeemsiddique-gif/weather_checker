// routes/auth.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// POST /api/register
router.post("/register", async (req, res) => {
  try {
    const { username = "", email = "", password = "" } = req.body || {};
    if (!username.trim() || !email.trim() || !password) {
      return res.status(400).json({ error: "Missing username, email or password" });
    }

    // duplicate email
    db.query("SELECT id FROM users WHERE email = ?", [email.trim()], async (err, rows) => {
      if (err) {
        console.error("Register select error:", err);
        return res.status(500).json({ error: "database error" });
      }
      if (rows.length) {
        return res.status(409).json({ error: "Email already registered" });
      }

      const hash = await bcrypt.hash(password, 10);
      db.query(
        "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
        [username.trim(), email.trim(), hash],
        (err2, result) => {
          if (err2) {
            console.error("Register insert error:", err2);
            return res.status(500).json({ error: "database error" });
          }
          const user = { id: result.insertId, username: username.trim(), email: email.trim() };
          const token = signToken(user);
          res.json({ token, user });
        }
      );
    });
  } catch (e) {
    console.error("Register handler error:", e);
    res.status(500).json({ error: "server error" });
  }
});

// POST /api/login
router.post("/login", (req, res) => {
  try {
    const { email = "", password = "" } = req.body || {};
    if (!email.trim() || !password) {
      return res.status(400).json({ error: "Missing email or password" });
    }

    db.query("SELECT id, username, email, password_hash FROM users WHERE email = ?", [email.trim()], async (err, rows) => {
      if (err) {
        console.error("Login select error:", err);
        return res.status(500).json({ error: "database error" });
      }
      if (!rows.length) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const u = rows[0];
      const ok = await bcrypt.compare(password, u.password_hash);
      if (!ok) return res.status(401).json({ error: "Invalid credentials" });

      const user = { id: u.id, username: u.username, email: u.email };
      const token = signToken(user);
      res.json({ token, user });
    });
  } catch (e) {
    console.error("Login handler error:", e);
    res.status(500).json({ error: "server error" });
  }
});

module.exports = router;
