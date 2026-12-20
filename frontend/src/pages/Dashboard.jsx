import { useState, useEffect } from 'react'
import { Film, Eye, Bookmark, Heart } from 'lucide-react'
import StatCard from "../components/ui/StatCard"
import { getMoviesStatistics } from '../services/movieService'

function Dashboard() {

    const [stats, setStats] = useState(null)

    useEffect(() => {
        // Fetch statistics and update state
        const fetchStatistics = async () => {
            try {
                // 1. Call getMoviesStatistics()
                // 2. Wait for the returned data
                const data = await getMoviesStatistics()
                // 3. Update stats using setStats()
                setStats(data)
            } catch (error) {
                console.error('Failed to fetch statistics', error)
            }
        }

        fetchStatistics()
    }, [])

    if (!stats) {
        return <p className="text-gray-400">Loading statistics...</p>
    }

    return (
        <div>
            <p className="mt-2 mb-6 text-gray-400">
                Welcome to your movie collection.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard title="Total Movies" value={stats.totalMovies} icon={Film} />
                <StatCard title="Watched" value={stats.totalWatchedMovies} icon={Eye} />
                <StatCard title="Watchlist" value={stats.totalWatchlistMovies} icon={Bookmark} />
                <StatCard title="Favorites" value={stats.totalFavoriteMovies} icon={Heart} />
            </div>
        </div>
    )
}

export default Dashboard