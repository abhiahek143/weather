import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  fetchWeather,
  fetchWeatherByCoords,
  fetchForecast,
  fetchAirQuality,
  fetchHistory,
  fetchSuggestions
} from "../services/api";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

function Home() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [aqi, setAqi] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  // Load history
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await fetchHistory();
        setHistory(res.data || []);
      } catch (err) {
        console.log(err);
      }
    };
    loadHistory();
  }, []);

  // 🔎 Auto Suggestion (Debounced)
  useEffect(() => {
    const delay = setTimeout(async () => {
      if (city.length < 2) {
        setSuggestions([]);
        return;
      }

      try {
        const res = await fetchSuggestions(city);
        setSuggestions(res.data || []);
      } catch (err) {
        console.log(err);
      }
    }, 400);

    return () => clearTimeout(delay);
  }, [city]);

  const loadWeatherData = async (lat, lon) => {
    const forecastRes = await fetchForecast(lat, lon);
    setForecast(forecastRes.data || []);
    {/* 🕘 Recent Searches */}
{history.length > 0 && (
  <div
    style={{
      marginBottom: "40px",
      background: "rgba(255,255,255,0.06)",
      padding: "20px",
      borderRadius: "15px"
    }}
  >
    <h3 style={{ marginBottom: "15px" }}>Recent Searches</h3>

    <div
      style={{
        display: "flex",
        justifyContent: "center",
        gap: "12px",
        flexWrap: "wrap"
      }}
    >
      {history.map((item, index) => (
        <div
          key={index}
          onClick={() => handleSearch(item.city)}
          style={{
            padding: "8px 14px",
            background: "rgba(255,255,255,0.1)",
            borderRadius: "20px",
            cursor: "pointer",
            fontSize: "14px"
          }}
        >
          {item.city}
        </div>
      ))}
    </div>
  </div>
)}

    const airRes = await fetchAirQuality(lat, lon);
    setAqi(airRes.data?.main?.aqi || null);
  };

  const handleSearch = async (searchCity = city) => {
    if (!searchCity) return;

    try {
      setLoading(true);
      setSuggestions([]);

      const weatherRes = await fetchWeather(searchCity);
      setWeather(weatherRes.data);

      const { lat, lon } = weatherRes.data;
      await loadWeatherData(lat, lon);
       const historyRes = await fetchHistory();
      setHistory(historyRes.data || []);

    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) return;

    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const weatherRes = await fetchWeatherByCoords(
            latitude,
            longitude
          );
          setWeather(weatherRes.data);
          await loadWeatherData(latitude, longitude);
        } finally {
          setLoading(false);
        }
      },
      () => setLoading(false)
    );
  };

  const getBackground = () => {
    if (!weather)
      return "linear-gradient(135deg, #0f2027, #203a43, #2c5364)";
    if (weather.condition === "Rain")
      return "linear-gradient(135deg, #232526, #414345)";
    if (weather.condition === "Clear")
      return "linear-gradient(135deg, #1c1c1c, #2b5876)";
    if (weather.condition === "Clouds")
      return "linear-gradient(135deg, #485563, #29323c)";
    return "linear-gradient(135deg, #0f2027, #203a43, #2c5364)";
  };

  const getAQILabel = () => {
    if (!aqi) return "";
    if (aqi === 1) return "Good";
    if (aqi === 2) return "Fair";
    if (aqi === 3) return "Moderate";
    if (aqi === 4) return "Poor";
    return "Very Poor";
  };

  return (
    <motion.div
      style={{
        minHeight: "100vh",
        padding: "40px",
        background: getBackground(),
        color: "white",
        textAlign: "center"
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <h1 style={{ marginBottom: "30px" }}>Weather Application</h1>

      {/* Search Section */}
      <div style={{ position: "relative", marginBottom: "40px" }}>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Search city..."
          style={{
            padding: "14px",
            borderRadius: "10px",
            border: "none",
            width: "260px",
            background: "rgba(255,255,255,0.1)",
            color: "white"
          }}
        />

        <motion.button
          onClick={() => handleSearch()}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          style={{
            padding: "14px 20px",
            marginLeft: "12px",
            borderRadius: "10px",
            border: "none",
            background: "#1db954",
            color: "white"
          }}
        >
          Search
        </motion.button>

        <motion.button
          onClick={handleCurrentLocation}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          style={{
            padding: "14px 20px",
            marginLeft: "12px",
            borderRadius: "10px",
            border: "none",
            background: "#2196f3",
            color: "white"
          }}
        >
          📍 Current
        </motion.button>

        {/* 🔎 Auto Suggestion Dropdown */}
        {suggestions.length > 0 && (
          <div
            style={{
              position: "absolute",
              top: "55px",
              width: "260px",
              background: "rgba(0,0,0,0.9)",
              borderRadius: "10px",
              padding: "10px",
              textAlign: "left",
              zIndex: 20
            }}
          >
            {suggestions.map((item, index) => (
              <div
                key={index}
                onClick={() => {
                  setCity(item.name);
                  setSuggestions([]);
                  handleSearch(item.name);
                }}
                style={{
                  padding: "8px",
                  cursor: "pointer"
                }}
              >
                {item.name}, {item.state} {item.country}
              </div>
            ))}
          </div>
        )}
            </div>

      {/* Recent Search History */}
      {history && history.length > 0 ? (
        <div style={{ marginBottom: "40px" }}>
          <h3 style={{ marginBottom: "10px" }}>Recent Searches</h3>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "10px",
              flexWrap: "wrap"
            }}
          >
            {history.map((item, index) => (
              <div
                key={index}
                onClick={() => handleSearch(item.city)}
                style={{
                  padding: "6px 12px",
                  background: "rgba(255,255,255,0.1)",
                  borderRadius: "20px",
                  cursor: "pointer"
                }}
              >
                {item.city}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {loading && <div style={{ fontSize: "40px" }}>🌍</div>}
      

      {/* Current Weather */}
      {weather && (
        <div style={{ marginBottom: "40px" }}>
          <h2>{weather.city}</h2>
          <h1>{weather.temperature}°C</h1>
          <p>{weather.condition}</p>
        </div>
      )}

      {/* AQI Section */}
      {aqi && (
        <div style={{ marginBottom: "40px" }}>
          <h3>Air Quality Index</h3>
          <h2>{aqi}</h2>
          <p>{getAQILabel()}</p>
        </div>
      )}

      {/* Forecast Cards */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "18px",
          marginBottom: "40px"
        }}
      >
        {forecast.map((day, index) => (
          <div
            key={index}
            style={{
              background: "rgba(255,255,255,0.08)",
              padding: "18px",
              borderRadius: "18px",
              width: "160px"
            }}
          >
            <p>{new Date(day.date).toDateString()}</p>
            <h3>{day.temperature}°C</h3>
            <p>{day.condition}</p>
          </div>
        ))}
      </div>

      {/* Temperature Chart */}
      {forecast.length > 0 && (
        <div
          style={{
            background: "rgba(255,255,255,0.08)",
            padding: "30px",
            borderRadius: "20px"
          }}
        >
          <h3 style={{ marginBottom: "20px" }}>
            5 Day Temperature Trend
          </h3>

          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={forecast}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" hide />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="temperature"
                stroke="#1db954"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
}

export default Home;