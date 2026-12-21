import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Film, Heart, Search, Star } from 'lucide-react'
import MovieCard from '../components/movies/MovieCard'
import { getMovies, updateMovie } from '../services/movieService'

function getNormalizedStatus(status) {
    const normalized = String(status || '').trim().toUpperCase()
    return normalized === 'PENDING' ? 'PLANNED' : normalized
}

function Favorites() {
    const [movies, setMovies] = useState([])
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('all')
    const [sort, setSort] = useState('recent')
    const [updatingIds, setUpdatingIds] = useState(() => new Set())
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [actionMessage, setActionMessage] = useState('')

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
                setError('Could not load your favorites. Check the backend connection and try again.')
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
                setError('Could not load your favorites. Check the backend connection and try again.')
                console.error(requestError)
            })
            .finally(() => setLoading(false))
    }

    const favorites = movies.filter((movie) => movie.isFavorite === true)
    const ratedFavorites = favorites.filter(
        (movie) => movie.rating !== '' && movie.rating != null && Number.isFinite(Number(movie.rating)),
    )
    const averageRating = ratedFavorites.length
        ? (ratedFavorites.reduce((total, movie) => total + Number(movie.rating), 0) / ratedFavorites.length).toFixed(1)
        : '—'

    const removeFavorite = async (movie) => {
        const movieId = String(movie.id)
        setUpdatingIds((currentIds) => new Set(currentIds).add(movieId))
        setError('')
        setActionMessage('')

        try {
            await updateMovie(movie.id, { isFavorite: false })
            setMovies((currentMovies) => currentMovies.map((currentMovie) => (
                String(currentMovie.id) === movieId
                    ? { ...currentMovie, isFavorite: false }
                    : currentMovie
            )))
            setActionMessage(`${movie.title} removed from favorites.`)
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                `Could not update ${movie.title}. Please try again.`,
            )
            console.error(requestError)
        } finally {
            setUpdatingIds((currentIds) => {
                const nextIds = new Set(currentIds)
                nextIds.delete(movieId)
                return nextIds
            })
        }
    }

    const visibleMovies = favorites
        .filter((movie) => {
            const matchesSearch = movie.title
                ?.toLowerCase()
                .includes(search.trim().toLowerCase())
            const matchesStatus = status === 'all' ||
                getNormalizedStatus(movie.status) === status

            return matchesSearch && matchesStatus
        })
        .sort((first, second) => {
            if (sort === 'title') {
                return String(first.title || '').localeCompare(String(second.title || ''))
            }
            if (sort === 'rating') {
                return Number(second.rating || 0) - Number(first.rating || 0)
            }

            const firstDate = Date.parse(first.addedDate)
            const secondDate = Date.parse(second.addedDate)
            return (Number.isNaN(secondDate) ? 0 : secondDate) -
                (Number.isNaN(firstDate) ? 0 : firstDate)
        })

    if (loading) {
        return (
            <p className="py-12 text-center text-gray-400" role="status">
                Loading your favorites...
            </p>
        )
    }

    if (error && movies.length === 0) {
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
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-4">
                        <div className="rounded-xl bg-[#E50914]/15 p-3 text-[#E50914]">
                            <Heart size={24} fill="currentColor" aria-hidden="true" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-white">Your favorite movies</h2>
                            <p className="mt-1 text-sm text-gray-300">
                                A collection of the movies you love most.
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-5 border-t border-white/10 pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                        <div>
                            <p className="text-2xl font-bold text-white">{favorites.length}</p>
                            <p className="text-xs text-gray-400">Favorites</p>
                        </div>
                        <div>
                            <p className="flex items-center gap-1 text-2xl font-bold text-white">
                                <Star size={16} fill="currentColor" className="text-[#FACC15]" aria-hidden="true" />
                                {averageRating}
                            </p>
                            <p className="text-xs text-gray-400">Average rating</p>
                        </div>
                    </div>
                </div>
            </section>

            {error && (
                <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300" role="alert">
                    {error}
                </p>
            )}
            {actionMessage && (
                <p className="rounded-lg border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-300" role="status">
                    {actionMessage}
                </p>
            )}

            {favorites.length > 0 ? (
                <>
                    <section className="flex flex-col gap-4 rounded-2xl border border-white/5 bg-[#1a2535] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" aria-label="Search and filter favorites">
                        <label className="relative block flex-1">
                            <span className="sr-only">Search favorites by title</span>
                            <Search
                                size={17}
                                aria-hidden="true"
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                            />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search your favorites..."
                                className="w-full rounded-lg border border-gray-600 bg-[#101827] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-gray-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                            />
                        </label>

                        <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:justify-end">
                            <label className="min-w-0 text-sm text-gray-400">
                                Status
                                <select
                                    value={status}
                                    onChange={(event) => setStatus(event.target.value)}
                                    className="mt-1.5 w-full rounded-lg border border-gray-600 bg-[#101827] px-2.5 py-2 text-sm text-white focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914] sm:mt-0 sm:w-auto"
                                >
                                    <option value="all">All statuses</option>
                                    <option value="PLANNED">Planned</option>
                                    <option value="WATCHING">Watching</option>
                                    <option value="WATCHED">Watched</option>
                                </select>
                            </label>
                            <label className="min-w-0 text-sm text-gray-400">
                                Sort
                                <select
                                    value={sort}
                                    onChange={(event) => setSort(event.target.value)}
                                    className="mt-1.5 w-full rounded-lg border border-gray-600 bg-[#101827] px-2.5 py-2 text-sm text-white focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914] sm:mt-0 sm:w-auto"
                                >
                                    <option value="recent">Recently added</option>
                                    <option value="title">Title A–Z</option>
                                    <option value="rating">Highest rated</option>
                                </select>
                            </label>
                        </div>
                    </section>

                    <p className="text-sm text-gray-400" aria-live="polite">
                        Showing {visibleMovies.length} of {favorites.length} favorites
                    </p>

                    {visibleMovies.length > 0 ? (
                        <section aria-label="Favorite movies">
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                {visibleMovies.map((movie) => (
                                    <MovieCard
                                        key={movie.id}
                                        movie={movie}
                                        isFavoriteUpdating={updatingIds.has(String(movie.id))}
                                        onToggleFavorite={removeFavorite}
                                    />
                                ))}
                            </div>
                        </section>
                    ) : (
                        <div className="rounded-xl border border-dashed border-gray-600 px-6 py-10 text-center">
                            <Search size={30} className="mx-auto text-gray-500" aria-hidden="true" />
                            <h3 className="mt-3 font-semibold text-white">No matching favorites</h3>
                            <p className="mt-1 text-sm text-gray-400">
                                Try another title or status filter.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('')
                                    setStatus('all')
                                }}
                                className="mt-4 rounded-lg border border-gray-600 px-4 py-2 text-sm font-medium text-gray-200 transition-colors hover:bg-white/5"
                            >
                                Clear filters
                            </button>
                        </div>
                    )}
                </>
            ) : (
                <div className="rounded-xl border border-dashed border-gray-600 px-6 py-12 text-center">
                    <Film size={36} className="mx-auto text-gray-500" aria-hidden="true" />
                    <h3 className="mt-4 font-semibold text-white">No favorites yet</h3>
                    <p className="mt-1 text-sm text-gray-400">
                        Mark a movie as a favorite to keep it close at hand.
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

export default Favorites