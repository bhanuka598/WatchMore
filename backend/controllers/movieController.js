let movies = [
    {
        id: 1,
        title: "The Avengers",
        releaseYear: 2012,
        genre: "Action",
        duration: 143,
        director: "Joss Whedon",
        posterUrl: `https://cdn.marvel.com/content/1x/theavengers_lob_crd_03_0.webp`,
        description: "Marvel Studios presents in association with Paramount Pictures Marvel's The Avengers--the super hero team up of a lifetime, featuring iconic Marvel super heroes Iron Man, the Incredible Hulk, Thor, Captain America, Hawkeye and Black Widow.",
        status: "WATCHED",
        rating: 7,
        review: "A thrilling movie",
        isFavorite: true,
        addedDate: "2025-02-24",
        watchedDate: "2026-01-15"
    },
    {
        id: 2,
        title: "Avengers Endgame",
        releaseYear: 2019,
        genre: "Action",
        duration: 150,
        director: "Anthony Russo",
        posterUrl: `https://cdn.marvel.com/content/1x/avengersendgame_lob_crd_05.webp`,
        description: "The grave course of events set in motion by Thanos that wiped out half the universe and fractured the Avengers ranks compels the remaining Avengers to take one final stand in Marvel Studios' grand conclusion to twenty-two films, 'Avengers: Endgame.'",
        status: "WATCHED",
        rating: 5,
        review: "A little bit boring movie",
        isFavorite: true,
        addedDate: "2025-03-31",
        watchedDate: "2026-02-22"
    }
];

// Get all movies
exports.getMovies = (req, res) => {
    res.status(200).json(movies);
};

// View movie record by id
exports.getMovieById = (req, res) => {
    const id = Number(req.params.id);

    const movieRecord = movies.find(movieRecord => movieRecord.id == id);

    if (!movieRecord) {
        return res.status(404).json({
            message: "Movie not found"
        });
    } else {
        res.status(200).json(movieRecord);
    }
};

// Create movie record
exports.createMovie = (req, res) => {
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

    // Check duplicate ID
    const isDuplicate = movies.some(movieRecord => movieRecord.id === id);

    if (isDuplicate) {
        return res.status(409).json({
            message: "Movie ID already exists"
        });
    }

    // Check send data without title
    if (!title || !title.trim()) {
        return res.status(400).json({
            message: "Movie title is required"
        })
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

    return res.status(201).json({
        message: "Movie record created successfully",
        movieRecord: newMovieRecord
    })
};

// Update movie record
exports.updateMovie = (req, res) => {
    const id = Number(req.params.id);

    const updateMovieRecord = movies.find(updateMovieRecord => updateMovieRecord.id == id);

    if (!updateMovieRecord) {
        return res.status(404).json({
            message: "Movie not found"
        });
    }

    Object.assign(updateMovieRecord, req.body);

    res.status(201).json(updateMovieRecord);
};

// Delete movie record
exports.deleteMovie = (req, res) => {
    const id = Number(req.params.id);

    const exitstingMovieRecord = movies.some(exitstingMovieRecord => exitstingMovieRecord.id == id);

    if (!exitstingMovieRecord) {
        return res.status(404).json({
            message: "Movie not found"
        });
    }

    movies = movies.filter(exitstingMovieRecord => exitstingMovieRecord.id !== id);

    res.json({ message: "Movie deleted successfully" });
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