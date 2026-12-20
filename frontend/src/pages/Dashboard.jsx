import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Film, Eye, Bookmark, Heart, ArrowRight } from 'lucide-react'
import StatCard from "../components/ui/StatCard"
import MovieCard from '../components/movies/MovieCard'
import { getMovies, getMoviesStatistics } from '../services/movieService'

function Dashboard() {
    const [stats, setStats] = useState(null)
    const [movies, setMovies] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const requestDashboard = useCallback(
        () => Promise.all([getMoviesStatistics(), getMovies()]),
        [],
    )

    useEffect(() => {
        let isActive = true

        requestDashboard()
            .then(([statistics, movieRecords]) => {
                if (!isActive) return
                setStats(statistics)
                setMovies(movieRecords)
            })
            .catch((error) => {
                if (!isActive) return
                setError('Could not load your movie dashboard. Please try again.')
                console.error(error)
            })
            .finally(() => {
                if (isActive) setLoading(false)
            })

        return () => {
            isActive = false
        }
    }, [requestDashboard])

    const retryDashboard = () => {
        setLoading(true)
        setError(null)
        requestDashboard()
            .then(([statistics, movieRecords]) => {
                setStats(statistics)
                setMovies(movieRecords)
            })
            .catch((error) => {
                setError('Could not load your movie dashboard. Please try again.')
                console.error(error)
            })
            .finally(() => setLoading(false))
    }

    if (loading) {
        return (
            <p className="py-8 text-center text-gray-400" role="status">
                Loading your movie dashboard...
            </p>
        )
    }

    if (error) {
        return (
            <div className="rounded-xl bg-[#1a2535] px-6 py-10 text-center">
                <p className='text-red-400 mb-3'>{error}</p>
                <button
                    onClick={retryDashboard}
                    className="rounded-lg bg-[#E50914] px-4 py-2 text-white transition-colors hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    Try Again
                </button>
            </div>
        )
    }

    const recentMovies = [...movies]
        .sort((first, second) => {
            const firstDate = Date.parse(first.addedDate)
            const secondDate = Date.parse(second.addedDate)
            return (Number.isNaN(secondDate) ? 0 : secondDate) -
                (Number.isNaN(firstDate) ? 0 : firstDate)
        })
        .slice(0, 4)

    return (
        <div className="space-y-8">
            <section className="rounded-2xl bg-gradient-to-r from-[#243044] to-[#1a2535] px-6 py-8 sm:px-8">
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#E50914]">
                    Your personal cinema
                </p>
                <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                    Your movie collection, at a glance.
                </h2>
                <p className="mt-2 max-w-2xl text-gray-300">
                    Keep track of what you have watched, what is next, and the films you love.
                </p>
            </section>

            <section aria-label="Collection summary">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard title="Total Movies" value={stats.totalMovies} icon={Film} />
                    <StatCard title="Watched" value={stats.totalWatchedMovies} icon={Eye} />
                    <StatCard title="Watchlist" value={stats.totalWatchlistMovies} icon={Bookmark} />
                    <StatCard title="Favorites" value={stats.totalFavoriteMovies} icon={Heart} />
                </div>
            </section>

            <section aria-labelledby="recent-movies-heading">
                <div className="mb-5 flex items-center justify-between gap-4">
                    <div>
                        <h2 id="recent-movies-heading" className="text-xl font-semibold text-white">
                            Recently added
                        </h2>
                        <p className="mt-1 text-sm text-gray-400">
                            The latest movies in your collection.
                        </p>
                    </div>
                    <Link
                        to="/movies"
                        className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-gray-300 transition-colors hover:text-white"
                    >
                        View all <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                </div>

                {recentMovies.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                        {recentMovies.map((movie) => (
                            <MovieCard key={movie.id} movie={movie} />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-xl border border-dashed border-gray-600 px-6 py-10 text-center">
                        <Film size={32} className="mx-auto text-gray-500" aria-hidden="true" />
                        <p className="mt-3 font-medium text-white">Your collection is empty</p>
                        <p className="mt-1 text-sm text-gray-400">
                            Add your first movie to see it here.
                        </p>
                    </div>
                )}
            </section>
        </div>
    )
}

export default Dashboard