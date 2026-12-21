import axios from "axios"

const API_BASE_URL = "http://localhost:5000/api"

export const getMoviesStatistics = async () => {
    const statData = await axios.get(`${API_BASE_URL}/statistics`)

    return statData.data
}

export const getMovies = async () => {
    const moviesData = await axios.get(`${API_BASE_URL}/movies`)

    return moviesData.data
}

export const getMovieById = async (id) => {
    const movieData = await axios.get(`${API_BASE_URL}/movies/${encodeURIComponent(id)}`)

    return movieData.data
}

export const createMovie = async (movie) => {
    const response = await axios.post(`${API_BASE_URL}/movies`, movie)

    return response.data
}

export const updateMovie = async (id, updates) => {
    const response = await axios.put(
        `${API_BASE_URL}/movies/${encodeURIComponent(id)}`,
        updates,
    )

    return response.data
}

export const deleteMovie = async (id) => {
    const response = await axios.delete(`${API_BASE_URL}/movies/${encodeURIComponent(id)}`)

    return response.data
}
