import { useState, useEffect } from 'react'
import { Film, Eye, Bookmark, Heart } from 'lucide-react'
import StatCard from "../components/ui/StatCard"
import { getMoviesStatistics } from '../services/movieService'

function Dashboard() {

    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    // Fetch statistics and update state
    const fetchStatistics = async () => {
        try {
            setLoading(true)
            setError(null)

            // 1. Call getMoviesStatistics()
            // 2. Wait for the returned data
            const data = await getMoviesStatistics()
            // 3. Update stats using setStats()
            setStats(data)
        } catch (error) {
            setError('Failed to load movie statistics.')
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchStatistics()
    }, [])

    if (loading) {
        return <p className="text-gray-400">Loading statistics...</p>
    }

    if (error) {
        return (
            <div className='text-center'>
                <p className='text-red-400 mb-3'>{error}</p>

                <button
                    onClick={fetchStatistics}
                    className='bg-[#E50914] text-white px-4 py-2 rounded-lg'
                >
                    Try Again
                </button>
            </div>
        )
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