const { v4: uuidv4 } = require("uuid");     // Gives unique code for id

const { readMovies, writeMovies } = require("../services/movieService");

// Get all movies
exports.getMovies = async (req, res) => {
    try {
        const movies = await readMovies();

        return res.status(200).json(movies);
    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve movies"
        });
    }
};

// View movie record by id
exports.getMovieById = async (req, res) => {
    try {
        const movies = await readMovies();

        const movieRecord = movies.find(
            movieRecord => movieRecord.id == id
        );

        if (!movieRecord) {
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        res.status(200).json(movieRecord);
    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrueve movies"
        });
    }
};

// Create movie record
exports.createMovie = async (req, res) => {
    try {
        const { 
            id, 
            title, 
            releaseYear, 
            genre, 
            duration, 
            director, 
            posterUrl, 
            description, 
            status, 
            rating, 
            review,
            isFavorite,
            addedDate,
            watchedDate
        } = req.body;

        const movies = await readMovies();

        const isDuplicate = movies.find(
            movieRecord => movieRecord.id == id
        );

        if (isDuplicate) {
            return res.status(409).json({
                message: "Movie ID already exists"
            });
        }

        // Check send data without title
        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Movie title is required"
            });
        }

        // Create new movie record
        const newMovieRecord = {
            id: id,
            title: title,
            releaseYear: releaseYear,
            genre: genre,
            duration: duration || "",
            director: director || "",
            posterUrl: posterUrl || "",
            description: description || "",
            status: status,
            rating: rating || "",
            review: review || "",
            isFavorite: isFavorite,
            addedDate: addedDate,
            watchedDate: watchedDate || ""
        };

        movies.push(newMovieRecord);

        await writeMovies(movies);

        return res.status(201).json({
            message: "Movie record created successfully",
            movieRecord: newMovieRecord
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to create movie"
        });
    }
};

// Update movie record
exports.updateMovie = async (req, res) => {
    try {
        const movies = await readMovies();

        const updateMovieRecord = movies.find(
            updateMovieRecord => updateMovieRecord.id == req.params.id
        );

        if (!updateMovieRecord) {
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        await writeMovies(movies);

        return res.status(201).json({
            message: "Movie updated successfully",
            updateMovieRecord
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to update movie"
        });
    }
};

// Delete movie record
exports.deleteMovie = async (req, res) => {
    try {
        const movies = await readMovies();

        const exitstingMovieRecord = movies.some(
            exitstingMovieRecord => exitstingMovieRecord.id == id
        );

        if (!exitstingMovieRecord) {
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        const updatedMovieRecord = movies.filter(
            movieRecord => movieRecord.id !== req.params.id
        );

        return res.status(200).json({
            message: "Movie deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to delete movie"
        });
    }
};

// Calculate movie viewing statistics
exports.movieStatistics = (req, res) => {
    const totalMovies = movies.length;      // Calculate total movies

    // Calculate total watchlist movies
    const totalWatchlistMovies = movies.filter(
        movieRecord => movieRecord.status === "PLANNED" || movieRecord.status === "WATCHING"
    ).length;

    // Calculate total watched movies
    const totalWatchedMovies = movies.filter(
        movieRecord => movieRecord.status === "WATCHED"
    ).length;

    res.status(200).json({totalMovies, totalWatchlistMovies, totalWatchedMovies});
}