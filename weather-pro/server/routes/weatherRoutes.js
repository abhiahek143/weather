const express = require("express");
const router = express.Router();
const controller = require("../controllers/weatherController");

router.get("/", controller.getWeather);
router.get("/coords", controller.getWeatherByCoords);
router.get("/forecast", controller.getForecast);
router.get("/air-quality", controller.getAirQuality);
router.get("/history", controller.getHistory);
router.get("/suggestions", controller.getCitySuggestions);

module.exports = router;