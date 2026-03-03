const axios = require("axios");
const supabase = require("../config/supabaseClient");

// ==============================
// WEATHER BY CITY (Geocoding)
// ==============================
exports.getWeather = async (req, res) => {
  const { city } = req.query;

  if (!city) {
    return res.status(400).json({ error: "City is required" });
  }

  try {
    const geoRes = await axios.get(
      `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${process.env.WEATHER_API_KEY}`
    );

    if (!geoRes.data || geoRes.data.length === 0) {
      return res.status(404).json({ error: "City not found" });
    }

    const { lat, lon, name, state, country } = geoRes.data[0];

    const weatherRes = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${process.env.WEATHER_API_KEY}&units=metric`
    );

    const weather = weatherRes.data;

    // Save history safely
    try {
      await supabase.from("search_history").insert([{ city: name }]);
    } catch (err) {
      console.log("History insert failed:", err.message);
    }

    res.json({
      city: name,
      state,
      country,
      temperature: weather.main.temp,
      condition: weather.weather[0].main,
      lat,
      lon
    });

  } catch (err) {
    console.log("SERVER ERROR:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to fetch weather" });
  }
};

// ==============================
// WEATHER BY COORDINATES
// ==============================
exports.getWeatherByCoords = async (req, res) => {
  const { lat, lon } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({ error: "Latitude and Longitude required" });
  }

  try {
    const weatherRes = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${process.env.WEATHER_API_KEY}&units=metric`
    );

    const weather = weatherRes.data;

    res.json({
      city: weather.name,
      state: "",
      country: weather.sys.country,
      temperature: weather.main.temp,
      condition: weather.weather[0].main,
      lat,
      lon
    });

  } catch (err) {
    console.log("COORD WEATHER ERROR:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to fetch weather" });
  }
};

// ==============================
// FORECAST
// ==============================
exports.getForecast = async (req, res) => {
  const { lat, lon } = req.query;

  try {
    const forecastRes = await axios.get(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${process.env.WEATHER_API_KEY}&units=metric`
    );

    const daily = forecastRes.data.list
      .filter((_, i) => i % 8 === 0)
      .slice(0, 5)
      .map(item => ({
        date: item.dt_txt,
        temperature: item.main.temp,
        condition: item.weather[0].main
      }));

    res.json(daily);

  } catch (err) {
    console.log("FORECAST ERROR:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to fetch forecast" });
  }
};

// ==============================
// AIR QUALITY
// ==============================
exports.getAirQuality = async (req, res) => {
  const { lat, lon } = req.query;

  try {
    const airRes = await axios.get(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${process.env.WEATHER_API_KEY}`
    );

    res.json(airRes.data.list[0]);

  } catch (err) {
    console.log("AQI ERROR:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to fetch air quality" });
  }
};
// ==============================
// HISTORY
// ==============================
exports.getHistory = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("search_history")
      .select("*")
      .order("id", { ascending: false })
      .limit(5);

    if (error) {
      console.log("HISTORY ERROR:", error.message);
      return res.status(500).json({ error: "Failed to fetch history" });
    }

    res.json(data);

  } catch (err) {
    console.log("HISTORY ERROR:", err.message);
    res.status(500).json({ error: "Failed to fetch history" });
  }
};
// ==============================
// CITY AUTO SUGGESTION
// ==============================
exports.getCitySuggestions = async (req, res) => {
  const { query } = req.query;

  if (!query) {
    return res.json([]);
  }

  try {
    const response = await axios.get(
      `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${process.env.WEATHER_API_KEY}`
    );

    const cities = response.data.map((item) => ({
      name: item.name,
      state: item.state || "",
      country: item.country
    }));

    res.json(cities);

  } catch (err) {
    console.log("SUGGESTION ERROR:", err.message);
    res.status(500).json([]);
  }
};