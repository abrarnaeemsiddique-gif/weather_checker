// src/WeatherApp.js
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import FavoritesList from "./components/FavoritesList";
import DropdownWeather from "./components/DropdownWeather";
import { authHeader } from "./api/authHeader";

/* ---------------------------- small helpers ---------------------------- */
const ls = {
  get: (k, d) => {
    try {
      const v = localStorage.getItem(k);
      return v == null ? d : JSON.parse(v);
    } catch {
      return d;
    }
  },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

const round = (n) => Math.round(n);
const cToF = (c) => (c * 9) / 5 + 32;

function iconUrl(id) {
  return id ? `https://openweathermap.org/img/wn/${id}@2x.png` : "";
}

function buildQueryPayload(lastQuery) {
  if (!lastQuery) return null;
  if (lastQuery.lat != null && lastQuery.lon != null) {
    return { lat: lastQuery.lat, lon: lastQuery.lon };
  }
  if (lastQuery.city) {
    const body = { city: lastQuery.city };
    if (lastQuery.country) body.country = lastQuery.country;
    return body;
  }
  return null;
}

/* =============================== Component ============================== */
export default function WeatherApp() {
  const navigate = useNavigate();

  // UI state
  const [city, setCity] = useState("");
  const [error, setError] = useState("");

  // weather state
  const [data, setData] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [alerts, setAlerts] = useState([]);

  // display name fix (prefer user input)
  const [displayName, setDisplayName] = useState("");

  // toggles
  const [units, setUnits] = useState(ls.get("units", "metric"));
  const [autoRefresh, setAutoRefresh] = useState(ls.get("autoRefresh", false));
  const [theme, setTheme] = useState(
    document.documentElement.getAttribute("data-theme") || "light"
  );

  // remember last query
  const [lastQuery, setLastQuery] = useState(ls.get("lastQuery", null));
  const lastQueryRef = useRef(lastQuery);
  useEffect(() => {
    lastQueryRef.current = lastQuery;
    ls.set("lastQuery", lastQuery);
  }, [lastQuery]);

  // theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // auto refresh
  useEffect(() => {
    if (!autoRefresh || !lastQueryRef.current) return;
    const id = setInterval(() => {
      const payload = buildQueryPayload(lastQueryRef.current);
      if (payload) fetchCurrent(payload, true);
    }, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [autoRefresh]);

  const token = useMemo(() => localStorage.getItem("token") || "", []);

  /* ------------------------------ actions ------------------------------- */
  async function fetchCurrent(body, isRefresh = false) {
    try {
      setError("");
      const res = await axios.post("/api/weather", body);
      setData(res.data);
      const prefer = lastQueryRef.current?.label || res.data.city || "";
      setDisplayName(prefer);
      if (!isRefresh) setForecast([]);
    } catch (e) {
      setData(null);
      setForecast([]);
      setAlerts([]);
      setError(e.response?.data?.error || e.message || "Failed to fetch weather");
    }
  }

  async function fetchForecastForLastQuery() {
    const payload = buildQueryPayload(lastQueryRef.current);
    if (!payload) {
      setError("city is required");
      return;
    }
    try {
      setError("");
      const res = await axios.post("/api/forecast", payload);
      setForecast(res.data?.list || []);
    } catch (e) {
      setForecast([]);
      setError(e.response?.data?.error || e.message || "Failed to fetch forecast");
    }
  }

  // (optional) alerts – will show friendly message if One Call not enabled
  async function fetchAlertsForLastQuery() {
    const payload = buildQueryPayload(lastQueryRef.current);
    if (!payload) {
      setError("city is required");
      return;
    }
    try {
      setError("");
      const res = await axios.post("/api/alerts", payload);
      setAlerts(res.data?.alerts || []);
      if (!res.data?.alerts?.length) alert("No weather alerts.");
      else {
        alert(
          res.data.alerts
            .map((a) => `${a.event} — ${a.description?.slice(0, 120)}…`)
            .join("\n\n")
        );
      }
    } catch (e) {
      const msg =
        e.response?.data?.error ||
        e.message ||
        "Alerts not available (check OpenWeather One Call plan).";
      setError(msg);
      alert(msg);
    }
  }

  function handleUnitsToggle() {
    const next = units === "metric" ? "imperial" : "metric";
    setUnits(next);
    ls.set("units", next);
  }

  function handleThemeToggle() {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }

  function handleAutoRefreshToggle() {
    setAutoRefresh((v) => {
      const next = !v;
      ls.set("autoRefresh", next);
      return next;
    });
  }

  function displayTempC(v) {
    if (v == null) return "";
    return units === "imperial" ? `${round(cToF(v))}°F` : `${round(v)}°C`;
  }

  async function onSubmit(e) {
    e.preventDefault();
    const q = city.trim();
    if (!q) return setError("city is required");
    const qObj = { city: q, label: q };
    setLastQuery(qObj);
    setDisplayName(q);
    await fetchCurrent(qObj);
  }

  async function useMyLocation() {
    setError("");
    try {
      await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
        });
      }).then(async (pos) => {
        const payload = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        setLastQuery(payload);
        await fetchCurrent(payload);
      });
    } catch {
      alert("Failed to resolve your location.");
    }
  }

  async function addToFavorites() {
    if (!data) return;
    if (!token) return alert("Please login first.");
    try {
      await axios.post(
        "/api/favorites",
        { city: data.city, country: data.country || null },
        { headers: authHeader() }
      );
      alert("Added to favorites!");
    } catch (e) {
      alert(e.response?.data?.error || "Failed to add favorite");
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/auth", { replace: true });
  }

  /* ------------------------------- render ------------------------------- */
  const hasWeather = !!data;

  return (
    <div style={{ padding: 12, maxWidth: 980, margin: "0 auto" }}>
      {/* Top Controls */}
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <button onClick={handleThemeToggle}>
          {theme === "light" ? "Dark mode" : "Light mode"}
        </button>

        <form onSubmit={onSubmit} style={{ display: "flex", gap: 8, flex: 1 }}>
          <input
            placeholder="Enter city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            style={{ flex: 1, minWidth: 200 }}
          />
          <button type="submit">Get Weather</button>
        </form>

        <button onClick={useMyLocation}>Use my location</button>
        <button onClick={handleUnitsToggle}>{units === "metric" ? "°C" : "°F"}</button>
        <button onClick={handleAutoRefreshToggle}>
          Auto-refresh: {autoRefresh ? "ON" : "OFF"}
        </button>
        <button onClick={handleLogout}>Logout</button>
      </div>

      {/* Current Weather Card */}
      <div className="card" style={{ marginTop: 12 }}>
        <h2 style={{ marginTop: 0 }}>
          {hasWeather
            ? `Weather in ${displayName || data.city || ""} ${
                data?.country ? `(${data.country})` : ""
              }`
            : "Use the search above or your dropdown tool."}
        </h2>

        {error && <p style={{ color: "tomato" }}>{error}</p>}

        {hasWeather && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {data.icon ? (
                <img
                  src={iconUrl(data.icon)}
                  alt="icon"
                  width={48}
                  height={48}
                  style={{ imageRendering: "crisp-edges" }}
                />
              ) : null}
              <div>
                <p style={{ margin: 0 }}>
                  <strong>Temp:</strong> {displayTempC(data.temp)}
                </p>
                <p style={{ margin: 0 }}>
                  <strong>Condition:</strong> {data.condition}
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
              <button onClick={addToFavorites}>★ Add to favorites</button>
              <button onClick={fetchForecastForLastQuery}>Show 5-day forecast</button>
              <button onClick={fetchAlertsForLastQuery}>Show alerts</button>
            </div>

            {/* Forecast list */}
            {!!forecast?.length && (
              <div style={{ marginTop: 10 }}>
                <ul style={{ listStyle: "none", paddingLeft: 0, margin: 0 }}>
                  {forecast.map((d, i) => (
                    <li
                      key={`${d.date || d.dt || i}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "6px 0",
                        borderBottom: "1px solid var(--border)",
                      }}
                    >
                      <span style={{ width: 110 }}>{d.date}</span>
                      <span style={{ width: 80, fontWeight: 600 }}>
                        {displayTempC(d.temp)}
                      </span>
                      <span style={{ flex: 1 }}>{d.condition}</span>
                      {d.icon ? (
                        <img
                          alt="icon"
                          src={iconUrl(d.icon)}
                          style={{ width: 28, height: 28 }}
                        />
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>

      {/* Country/City dropdown helper */}
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ marginTop: 0 }}>Weather by country/city</h3>
        <DropdownWeather />
      </div>

      {/* Favorites */}
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ marginTop: 0 }}>Your favorites</h3>
        {token ? <FavoritesList /> : <p>Login to see your favorites.</p>}
      </div>
    </div>
  );
}
