import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Film, Search, SlidersHorizontal } from 'lucide-react'
import MovieCard from '../components/movies/MovieCard'
import { getMovies } from '../services/movieService'

const initialFilters = {
    search: '',
    genre: 'all',
    year: 'all',
    status: 'all',
    rating: 'all',
    sort: 'recent',
}

function getNormalizedStatus(status) {
    const normalized = status?.toUpperCase()
    return normalized === 'PLANNED';
}

function getMovieRating(movie) {
    if (movie.rating === '' || movie.rating == null) return null

    const rating = Number(movie.rating)
    return Number.isFinite(rating) ? rating : null
}

function Movies() {
    const [movies, setMovies] = useState([])
    const [filters, setFilters] = useState(initialFilters)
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
                setError('Could not load your movies. Check the backend connection and try again.')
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
                setError('Could not load your movies. Check the backend connection and try again.')
                console.error(requestError)
            })
            .finally(() => setLoading(false))
    }

    const updateFilter = (event) => {
        const { name, value } = event.target
        setFilters((currentFilters) => ({
            ...currentFilters,
            [name]: value,
        }))
    }

    const clearFilters = () => setFilters(initialFilters)

    const genres = [...new Set(
        movies.flatMap((movie) =>
            String(movie.genre || '')
                .split(',')
                .map((genre) => genre.trim())
                .filter(Boolean),
        ),
    )].sort((first, second) => first.localeCompare(second))

    const years = [...new Set(
        movies
            .map((movie) => String(movie.releaseYear || '').trim())
            .filter(Boolean),
    )].sort((first, second) => Number(second) - Number(first))

    const filteredMovies = movies
        .filter((movie) => {
            const titleMatches = movie.title
                ?.toLowerCase()
                .includes(filters.search.trim().toLowerCase())
            const movieGenres = String(movie.genre || '')
                .split(',')
                .map((genre) => genre.trim().toLowerCase())
            const genreMatches = filters.genre === 'all' ||
                movieGenres.includes(filters.genre.toLowerCase())
            const yearMatches = filters.year === 'all' ||
                String(movie.releaseYear || '') === filters.year
            const statusMatches = filters.status === 'all' ||
                getNormalizedStatus(movie.status) === filters.status
            const rating = getMovieRating(movie)
            const ratingMatches = filters.rating === 'all' ||
                (filters.rating === 'unrated' && rating === null) ||
                (filters.rating !== 'unrated' && rating !== null && rating >= Number(filters.rating))

            return titleMatches && genreMatches && yearMatches && statusMatches && ratingMatches
        })
        .sort((first, second) => {
            if (filters.sort === 'title') {
                return String(first.title || '').localeCompare(String(second.title || ''))
            }
            if (filters.sort === 'year') {
                return Number(second.releaseYear || 0) - Number(first.releaseYear || 0)
            }
            if (filters.sort === 'rating') {
                return (getMovieRating(second) || 0) - (getMovieRating(first) || 0)
            }

            const firstDate = Date.parse(first.addedDate)
            const secondDate = Date.parse(second.addedDate)
            return (Number.isNaN(secondDate) ? 0 : secondDate) -
                (Number.isNaN(firstDate) ? 0 : firstDate)
        })

    const hasActiveFilters = Object.entries(filters).some(([name, value]) => (
        name === 'sort' ? value !== initialFilters.sort : value !== initialFilters[name]
    ))

    const selectClassName = 'w-full rounded-lg border border-gray-600 bg-[#101827] px-3 py-2.5 text-sm text-white focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]'
    const labelClassName = 'block text-xs font-medium text-gray-400'

    if (loading) {
        return (
            <p className="py-12 text-center text-gray-400" role="status">
                Loading your movie collection...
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
                        <Film size={24} aria-hidden="true" />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-white">Your movie collection</h2>
                        <p className="mt-1 text-sm text-gray-300">
                            Search, sort, and filter the movies you have added.
                        </p>
                    </div>
                </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-white/5 bg-[#1a2535] p-4 sm:p-5" aria-label="Search and filter movies">
                <div className="flex flex-col gap-4 lg:flex-row">
                    <label className="relative block flex-1">
                        <span className="sr-only">Search movie titles</span>
                        <Search
                            size={18}
                            aria-hidden="true"
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                        />
                        <input
                            type="search"
                            name="search"
                            value={filters.search}
                            onChange={updateFilter}
                            placeholder="Search by movie title..."
                            className="w-full rounded-lg border border-gray-600 bg-[#101827] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-gray-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                        />
                    </label>

                    <label className={`${labelClassName} lg:w-48`}>
                        Sort by
                        <select
                            name="sort"
                            value={filters.sort}
                            onChange={updateFilter}
                            className={`${selectClassName} mt-1.5`}
                        >
                            <option value="recent">Recently added</option>
                            <option value="title">Title A–Z</option>
                            <option value="year">Release year</option>
                            <option value="rating">Highest rated</option>
                        </select>
                    </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <label className={labelClassName}>
                        Genre
                        <select
                            name="genre"
                            value={filters.genre}
                            onChange={updateFilter}
                            className={`${selectClassName} mt-1.5`}
                        >
                            <option value="all">All genres</option>
                            {genres.map((genre) => (
                                <option key={genre} value={genre}>{genre}</option>
                            ))}
                        </select>
                    </label>

                    <label className={labelClassName}>
                        Release year
                        <select
                            name="year"
                            value={filters.year}
                            onChange={updateFilter}
                            className={`${selectClassName} mt-1.5`}
                        >
                            <option value="all">All years</option>
                            {years.map((year) => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </label>

                    <label className={labelClassName}>
                        Status
                        <select
                            name="status"
                            value={filters.status}
                            onChange={updateFilter}
                            className={`${selectClassName} mt-1.5`}
                        >
                            <option value="all">All statuses</option>
                            <option value="PLANNED">Planned</option>
                            <option value="WATCHING">Watching</option>
                            <option value="WATCHED">Watched</option>
                        </select>
                    </label>

                    <label className={labelClassName}>
                        Rating
                        <select
                            name="rating"
                            value={filters.rating}
                            onChange={updateFilter}
                            className={`${selectClassName} mt-1.5`}
                        >
                            <option value="all">Any rating</option>
                            <option value="unrated">Not rated</option>
                            {Array.from({ length: 10 }, (_, index) => index + 1).map((rating) => (
                                <option key={rating} value={rating}>
                                    {rating}+ / 10
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                    <p className="flex items-center gap-2 text-sm text-gray-400" aria-live="polite">
                        <SlidersHorizontal size={15} aria-hidden="true" />
                        {`Showing ${filteredMovies.length} of ${movies.length} ${movies.length === 1 ? 'movie' : 'movies'}`}
                    </p>
                    <button
                        type="button"
                        onClick={clearFilters}
                        disabled={!hasActiveFilters}
                        className="text-sm font-medium text-gray-300 underline decoration-gray-500 underline-offset-4 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Clear filters
                    </button>
                </div>
            </section>

            {filteredMovies.length > 0 ? (
                <section aria-label="Movie results">
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                        {filteredMovies.map((movie) => (
                            <MovieCard key={movie.id} movie={movie} />
                        ))}
                    </div>
                </section>
            ) : movies.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-600 px-6 py-12 text-center">
                    <Film size={36} className="mx-auto text-gray-500" aria-hidden="true" />
                    <h3 className="mt-4 font-semibold text-white">Your collection is empty</h3>
                    <p className="mt-1 text-sm text-gray-400">
                        Add your first movie to start building your collection.
                    </p>
                    <Link
                        to="/movies/new"
                        className="mt-5 inline-flex rounded-lg bg-[#E50914] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
                    >
                        Add your first movie
                    </Link>
                </div>
            ) : (
                <div className="rounded-xl border border-dashed border-gray-600 px-6 py-10 text-center">
                    <h3 className="font-semibold text-white">No movies match these filters</h3>
                    <p className="mt-1 text-sm text-gray-400">
                        Try another search or clear the filters to see your full collection.
                    </p>
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-4 rounded-lg border border-gray-600 px-4 py-2 text-sm font-medium text-gray-200 transition-colors hover:bg-white/5"
                    >
                        Clear filters
                    </button>
                </div>
            )}
        </div>
    )
}

export default Movies
