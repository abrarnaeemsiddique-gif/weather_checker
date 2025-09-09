// src/App.js
import { useState } from "react";
import axios from "axios";

export default function App() {
  const [city, setCity] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const getWeather = async (e) => {
    e.preventDefault();           // prevent page reload
    setError(""); setData(null);
    try {
      // If you added CRA proxy, this can be "/api/weather"
      const res = await axios.post("http://localhost:5001/api/weather", {
        city,                      // add country if you want: country: "bd"
      });
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <form onSubmit={getWeather}>
        <input
          placeholder="Enter city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button type="submit">Get Weather</button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {data && (
        <div style={{ marginTop: 12 }}>
          <h3>Weather in {data.city}</h3>
          <p>Temp: {data.temp} °C</p>
          <p>Condition: {data.condition}</p>
        </div>
      )}
    </div>
  );
}
