import React, { useState } from "react";
import axios from "axios";

const DropdownWeather = () => {
  const [city, setCity] = useState("");
  const [country, setCountry] = useState(""); // use 2-letter codes
  const [weather, setWeather] = useState(null);
  const [err, setErr] = useState("");

  const handleFetchWeather = async () => {
    if (!city || !country) return;
    try {
      setErr(""); setWeather(null);
      const res = await axios.post("/api/weather", { city, country });
      setWeather(res.data);
    } catch (e) {
      setErr(e.response?.data?.error || e.message);
    }
  };

  return (
    <div>
      <h4>Weather by country/city</h4>
      <div style={{ display: "flex", gap: 8 }}>
        <select value={country} onChange={(e) => setCountry(e.target.value)}>
          <option value="">Select Country</option>
          <option value="bd">Bangladesh</option>
          <option value="in">India</option>
          <option value="us">USA</option>
          <option value="jp">Japan</option>
          <option value="uk">UK</option>
        </select>

        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city"
        />

        <button onClick={handleFetchWeather}>Get Weather</button>
      </div>

      {err && <p style={{ color: "red" }}>{err}</p>}

      {weather && (
        <div style={{ marginTop: 8 }}>
          <strong>
            {weather.city}{weather.country ? ` (${weather.country})` : ""}
          </strong>
          <div>Temp: {Math.round(weather.temp)} °C</div>
          <div>Condition: {weather.condition}</div>
        </div>
      )}
    </div>
  );
};

export default DropdownWeather;
