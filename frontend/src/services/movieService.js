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
