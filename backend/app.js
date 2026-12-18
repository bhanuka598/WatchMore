const express = require("express");
const cors = require("cors");

const app = express();;     // Use app fuction inside express

app.use(cors());    // Enable cross origin
app.use(express.json());    // Use JSON objects to parse data with frontend

module.exports = app;