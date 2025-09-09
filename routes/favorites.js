// routes/favorites.js
const express = require("express");
const db = require("../db");
const auth = require("../middleware/auth"); // must export a function (req,res,next)

const router = express.Router();


router.get("/favorites", auth, (req, res) => {
  const sql = `
    SELECT id, city, country, created_at
    FROM favorites
    WHERE user_id = ?
    ORDER BY created_at DESC
  `;
  db.query(sql, [req.user.id], (err, rows) => {
    if (err) {
      console.error("Favorites list error:", err);
      return res.status(500).json({ error: "database error" });
    }
    res.json(rows);
  });
});


router.post("/favorites", auth, (req, res) => {
  let { city = "", country = "" } = req.body || {};
  city = String(city).trim();
  country = String(country).trim().toLowerCase(); // use "" when none

  if (!city) return res.status(400).json({ error: "city is required" });

  // UNIQUE(user_id, city, country) is already on the table
  // INSERT IGNORE -> duplicate is silently skipped (affectedRows = 0)
  const sql = "INSERT IGNORE INTO favorites (user_id, city, country) VALUES (?, ?, ?)";
  db.query(sql, [req.user.id, city, country], (err, result) => {
    if (err) return res.status(500).json({ error: "database error" });

    if (result.affectedRows === 0) {
      // duplicate
      return res.status(200).json({ created: false, message: "Already in favorites" });
    }

    // new row
    return res.status(201).json({ created: true, id: result.insertId, city, country });
  });
});



router.delete("/favorites/:id", auth, (req, res) => {
  const sql = `DELETE FROM favorites WHERE id = ? AND user_id = ?`;
  db.query(sql, [req.params.id, req.user.id], (err, result) => {
    if (err) {
      console.error("Favorites delete error:", err);
      return res.status(500).json({ error: "database error" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "not found" });
    }
    res.status(204).end();
  });
});

module.exports = router;
