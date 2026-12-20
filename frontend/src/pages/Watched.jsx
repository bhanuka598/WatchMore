import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock3, Eye, Film, Search, Star } from 'lucide-react'
import MovieCard from '../components/movies/MovieCard'
import { getMovies } from '../services/movieService'

function getTimestamp(value) {
    const timestamp = Date.parse(value)
    return Number.isNaN(timestamp) ? 0 : timestamp
}

function Watched() {
    const [movies, setMovies] = useState([])
    const [search, setSearch] = useState('')
    const [sort, setSort] = useState('watched')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const requestMovies = useCallback(() => getMovies(), [])

    useEffect(() => {
        let isActive = true

        requestMovies()
            .then((movieRecords) => {
                if (!Array.isArray(movieRecords)) {
                    throw new Error('The movies response was not a list.')
                }
                if (isActive) setMovies(movieRecords)
            })
            .catch((requestError) => {
                if (!isActive) return
                setError('Could not load your watch history. Check the backend connection and try again.')
                console.error(requestError)
            })
            .finally(() => {
                if (isActive) setLoading(false)
            })

        return () => {
            isActive = false
        }
    }, [requestMovies])

    const retryLoading = () => {
        setLoading(true)
        setError('')
        requestMovies()
            .then((movieRecords) => {
                if (!Array.isArray(movieRecords)) {
                    throw new Error('The movies response was not a list.')
                }
                setMovies(movieRecords)
            })
            .catch((requestError) => {
                setError('Could not load your watch history. Check the backend connection and try again.')
                console.error(requestError)
            })
            .finally(() => setLoading(false))
    }

    const watchedMovies = movies.filter(
        (movie) => String(movie.status || '').trim().toUpperCase() === 'WATCHED',
    )
    const ratedMovies = watchedMovies.filter(
        (movie) => movie.rating !== '' && movie.rating != null && Number.isFinite(Number(movie.rating)),
    )
    const totalMinutes = watchedMovies.reduce((total, movie) => {
        const duration = Number(movie.duration)
        return total + (Number.isFinite(duration) && duration > 0 ? duration : 0)
    }, 0)
    const averageRating = ratedMovies.length
        ? (ratedMovies.reduce((total, movie) => total + Number(movie.rating), 0) / ratedMovies.length).toFixed(1)
        : '—'
    const totalWatchTime = totalMinutes > 0
        ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`
        : '—'

    const visibleMovies = watchedMovies
        .filter((movie) => movie.title?.toLowerCase().includes(search.trim().toLowerCase()))
        .sort((first, second) => {
            if (sort === 'title') {
                return String(first.title || '').localeCompare(String(second.title || ''))
            }
            if (sort === 'rating') {
                return Number(second.rating || 0) - Number(first.rating || 0)
            }
            if (sort === 'added') {
                return getTimestamp(second.addedDate) - getTimestamp(first.addedDate)
            }
            return getTimestamp(second.watchedDate) - getTimestamp(first.watchedDate)
        })

    if (loading) {
        return (
            <p className="py-12 text-center text-gray-400" role="status">
                Loading your watch history...
            </p>
        )
    }

    if (error) {
        return (
            <div className="rounded-xl bg-[#1a2535] px-6 py-10 text-center">
                <p className="mb-4 text-red-300" role="alert">{error}</p>
                <button
                    type="button"
                    onClick={retryLoading}
                    className="rounded-lg bg-[#E50914] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    Try again
                </button>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <section className="rounded-2xl bg-gradient-to-r from-[#243044] to-[#1a2535] p-5 sm:p-7">
                <div className="flex items-start gap-4">
                    <div className="rounded-xl bg-[#E50914]/15 p-3 text-[#E50914]">
                        <Eye size={24} aria-hidden="true" />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-white">Your watch history</h2>
                        <p className="mt-1 text-sm text-gray-300">
                            Revisit the movies you have completed and the dates you watched them.
                        </p>
                    </div>
                </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-3" aria-label="Watch history summary">
                <div className="rounded-xl border border-white/5 bg-[#1a2535] p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-400">Movies watched</p>
                        <Eye size={18} className="text-[#E50914]" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-3xl font-bold text-white">{watchedMovies.length}</p>
                </div>
                <div className="rounded-xl border border-white/5 bg-[#1a2535] p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-400">Total watch time</p>
                        <Clock3 size={18} className="text-[#E50914]" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-3xl font-bold text-white">{totalWatchTime}</p>
                </div>
                <div className="rounded-xl border border-white/5 bg-[#1a2535] p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-400">Average rating</p>
                        <Star size={18} className="text-[#FACC15]" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-3xl font-bold text-white">
                        {averageRating}
                        {averageRating !== '—' && <span className="ml-1 text-base font-medium text-gray-400">/ 10</span>}
                    </p>
                    {ratedMovies.length > 0 && (
                        <p className="mt-1 text-xs text-gray-500">From {ratedMovies.length} rated movies</p>
                    )}
                </div>
            </section>

            {watchedMovies.length > 0 ? (
                <>
                    <section className="flex flex-col gap-4 rounded-2xl border border-white/5 bg-[#1a2535] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" aria-label="Search and sort watch history">
                        <label className="relative block flex-1">
                            <span className="sr-only">Search watched movies by title</span>
                            <Search
                                size={17}
                                aria-hidden="true"
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                            />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search your watched movies..."
                                className="w-full rounded-lg border border-gray-600 bg-[#101827] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-gray-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                            />
                        </label>

                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <p className="text-sm text-gray-400" aria-live="polite">
                                Showing {visibleMovies.length} of {watchedMovies.length}
                            </p>
                            <label className="flex items-center gap-2 text-sm text-gray-400">
                                Sort
                                <select
                                    value={sort}
                                    onChange={(event) => setSort(event.target.value)}
                                    className="rounded-lg border border-gray-600 bg-[#101827] px-2.5 py-2 text-sm text-white focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                                >
                                    <option value="watched">Recently watched</option>
                                    <option value="added">Recently added</option>
                                    <option value="title">Title A–Z</option>
                                    <option value="rating">Highest rated</option>
                                </select>
                            </label>
                        </div>
                    </section>

                    {visibleMovies.length > 0 ? (
                        <section aria-label="Watched movies">
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                {visibleMovies.map((movie) => (
                                    <MovieCard key={movie.id} movie={movie} showWatchedDate />
                                ))}
                            </div>
                        </section>
                    ) : (
                        <div className="rounded-xl border border-dashed border-gray-600 px-6 py-10 text-center">
                            <Search size={30} className="mx-auto text-gray-500" aria-hidden="true" />
                            <h3 className="mt-3 font-semibold text-white">No matching movies</h3>
                            <p className="mt-1 text-sm text-gray-400">
                                Try a different title or clear your search.
                            </p>
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                className="mt-4 rounded-lg border border-gray-600 px-4 py-2 text-sm font-medium text-gray-200 transition-colors hover:bg-white/5"
                            >
                                Clear search
                            </button>
                        </div>
                    )}
                </>
            ) : (
                <div className="rounded-xl border border-dashed border-gray-600 px-6 py-12 text-center">
                    <Film size={36} className="mx-auto text-gray-500" aria-hidden="true" />
                    <h3 className="mt-4 font-semibold text-white">No watched movies yet</h3>
                    <p className="mt-1 text-sm text-gray-400">
                        Mark a movie as Watched to start building your viewing history.
                    </p>
                    <Link
                        to="/movies"
                        className="mt-5 inline-flex rounded-lg border border-gray-600 px-4 py-2 text-sm font-medium text-gray-200 transition-colors hover:bg-white/5"
                    >
                        Browse all movies
                    </Link>
                </div>
            )}
        </div>
    )
}

export default Watched