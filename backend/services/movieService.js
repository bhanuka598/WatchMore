const fs = require("fs/promises");
const path = require("path");

const filePath = path.join(
    __dirname,
    "../data/movies.json"
);

// Read movies from JSON file
const readMovies = async () => {
    const data = await fs.readFile(filePath, "utf-8");

    return JSON.parse(data);
};

// Write movies to JSON file
const writeMovies = async (movies) => {
    await fs.writeFile(
        filePath,
        JSON.stringify(movies, null, 4),
        "utf-8"
    );
};

// Export modules
module.exports = {
    readMovies,
    writeMovies
};