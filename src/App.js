// src/App.js
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import WeatherApp from "./WeatherApp";
import AuthPage from "./pages/AuthPage"; // <-- path fix

export default function App() {
  const token = localStorage.getItem("token");

  return (
    <Routes>
      {!token ? (
        <>
          <Route path="/auth" element={<AuthPage />} />
          <Route path="*" element={<Navigate to="/auth" replace />} />
        </>
      ) : (
        <>
          <Route path="/" element={<WeatherApp />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </>
      )}
    </Routes>
  );
}
