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
            movieRecord => String(movieRecord.id) === String(req.params.id)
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

        Object.assign(updateMovieRecord, req.body);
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
        const movieId = String(req.params.id);

        const existingMovieRecord = movies.some(
            movieRecord => String(movieRecord.id) === movieId
        );

        if (!existingMovieRecord) {
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        const updatedMovies = movies.filter(
            movieRecord => String(movieRecord.id) !== movieId
        );

        await writeMovies(updatedMovies);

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
exports.movieStatistics = async (req, res) => {
    try {
        const movies = await readMovies();

        const stats = movies.reduce((acc, movieRecord) => {
            acc.totalMovies++;

            if (movieRecord.status === "PLANNED" || movieRecord.status === "WATCHING"){
                acc.totalWatchlistMovies++;
            }

            if (movieRecord.status === "WATCHED"){
                acc.totalWatchedMovies++;
            }

            if (movieRecord.isFavorite === true){
                acc.totalFavoriteMovies++;
            }

            return acc;
        }, {
            totalMovies: 0,
            totalWatchlistMovies: 0,
            totalWatchedMovies: 0,
            totalFavoriteMovies: 0
        });

        return res.status(200).json(stats);
    } catch (error) {
        return res.status(500).json({
            message: "Failed to calculate statistics"
        });
    }
};