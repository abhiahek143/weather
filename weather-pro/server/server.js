const express = require("express");
const cors = require("cors");
require("dotenv").config();

const routes = require("./routes/weatherRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/weather", routes);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});