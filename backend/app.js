const express = require("express");
const cors = require("cors");

const movieRoutes = require("./routes/movieRoutes");    // Import movie routes
const movieStatRoutes = require("./routes/movieStatRoutes");

const app = express();;     // Access methods inside express

// Registering middleware
app.use(cors());    // Enable cross origin
app.use(express.json());    // Use JSON objects to parse data with frontend

// Health check route
app.use("/api/health", (req, res) => {
    res.json("API is healthy!");
});

// Movie routes
app.use("/api/movies", movieRoutes);
app.use("/api/statistics", movieStatRoutes);

module.exports = app;