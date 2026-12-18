const fs = require("fs/promises");
const path = require("path");

const filePath = path.join(
    _dirname,
    "../data/movies.json"
);

// Read movies from JSON file
const readMovies = async () => {
    const data = await fs.readFile(filePath, "utf-8");

    return JSON.parse(data);
};