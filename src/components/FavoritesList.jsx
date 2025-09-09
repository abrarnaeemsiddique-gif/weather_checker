import React, { useEffect, useState } from "react";
import axios from "axios";
import { authHeader } from "../api/authHeader";

export default function FavoritesList() {
  const [items, setItems] = useState([]);

  const load = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const r = await axios.get("/api/favorites", { headers: authHeader() });
      setItems(r.data || []);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    try {
      await axios.delete(`/api/favorites/${id}`, { headers: authHeader() });
      setItems(items.filter(i => i.id !== id));
    } catch (e) {
      alert(e.response?.data?.error || "Failed to remove");
    }
  };

  if (!localStorage.getItem("token")) return <p>Login to see your favorites.</p>;

  return (
    <div>
      <h3>Your favorites</h3>
      {!items.length ? (
        <p>No favorites yet.</p>
      ) : (
        <ul>
          {items.map((i) => (
            <li key={i.id}>
              {i.city}{i.country ? ` (${i.country.toLowerCase()})` : ""}
              <button style={{ marginLeft: 8 }} onClick={() => remove(i.id)}>✕</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
