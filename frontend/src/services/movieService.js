import axios from "axios"

const API_URL = `http://localhost:5000/api/statistics`

export const getMoviesStatistics = async () => {
    // Make GET request
    const statData = await axios.get(API_URL)

    // Return the response data
    return statData.data
}
