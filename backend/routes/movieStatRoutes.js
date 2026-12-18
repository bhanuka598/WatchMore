const express = require("express");
const router = express.Router();

const {
    movieStatistics
} = require("../controllers/movieController");

router.get("/", movieStatistics);

module.exports = router;