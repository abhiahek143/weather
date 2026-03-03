import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/weather"
});

export const fetchWeather = (city) =>
  API.get(`/?city=${city}`);

export const fetchWeatherByCoords = (lat, lon) =>
  API.get(`/coords?lat=${lat}&lon=${lon}`);

export const fetchForecast = (lat, lon) =>
  API.get(`/forecast?lat=${lat}&lon=${lon}`);

export const fetchAirQuality = (lat, lon) =>
  API.get(`/air-quality?lat=${lat}&lon=${lon}`);

export const fetchHistory = () =>
  API.get(`/history`);
export const fetchSuggestions = (query) =>
  API.get(`/suggestions?query=${query}`);