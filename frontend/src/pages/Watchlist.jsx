import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Clapperboard, Film, Search } from 'lucide-react'
import MovieCard from '../components/movies/MovieCard'
import { getMovies } from '../services/movieService'

const tabs = [
    { value: 'all', label: 'All watchlist' },
    { value: 'PLANNED', label: 'Planned' },
    { value: 'WATCHING', label: 'Watching now' },
]

function normalizeStatus(status) {
    const normalized = String(status || '').trim().toUpperCase()
    return normalized === 'PENDING' ? 'PLANNED' : normalized
}

function Watchlist() {
    const [movies, setMovies] = useState([])
    const [activeTab, setActiveTab] = useState('all')
    const [search, setSearch] = useState('')
    const [sort, setSort] = useState('recent')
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
                setError('Could not load your watchlist. Check the backend connection and try again.')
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
                setError('Could not load your watchlist. Check the backend connection and try again.')
                console.error(requestError)
            })
            .finally(() => setLoading(false))
    }

    const watchlistMovies = movies.filter((movie) => {
        const status = normalizeStatus(movie.status)
        return status === 'PLANNED' || status === 'WATCHING'
    })
    const plannedCount = watchlistMovies.filter(
        (movie) => normalizeStatus(movie.status) === 'PLANNED',
    ).length
    const watchingCount = watchlistMovies.filter(
        (movie) => normalizeStatus(movie.status) === 'WATCHING',
    ).length
    const tabCounts = {
        all: watchlistMovies.length,
        PLANNED: plannedCount,
        WATCHING: watchingCount,
    }

    const visibleMovies = watchlistMovies
        .filter((movie) => {
            const matchesTab = activeTab === 'all' ||
                normalizeStatus(movie.status) === activeTab
            const matchesSearch = movie.title
                ?.toLowerCase()
                .includes(search.trim().toLowerCase())

            return matchesTab && matchesSearch
        })
        .sort((first, second) => {
            if (sort === 'title') {
                return String(first.title || '').localeCompare(String(second.title || ''))
            }
            if (sort === 'year') {
                return Number(second.releaseYear || 0) - Number(first.releaseYear || 0)
            }

            const firstDate = Date.parse(first.addedDate)
            const secondDate = Date.parse(second.addedDate)
            return (Number.isNaN(secondDate) ? 0 : secondDate) -
                (Number.isNaN(firstDate) ? 0 : firstDate)
        })

    if (loading) {
        return (
            <p className="py-12 text-center text-gray-400" role="status">
                Loading your watchlist...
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
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-4">
                        <div className="rounded-xl bg-[#E50914]/15 p-3 text-[#E50914]">
                            <Bookmark size={24} aria-hidden="true" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-white">Your watchlist</h2>
                            <p className="mt-1 text-sm text-gray-300">
                                Keep track of what you want to watch and what you have started.
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-5 border-t border-white/10 pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                        <div>
                            <p className="text-2xl font-bold text-white">{plannedCount}</p>
                            <p className="text-xs text-gray-400">Planned</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">{watchingCount}</p>
                            <p className="text-xs text-gray-400">Watching</p>
                        </div>
                    </div>
                </div>
            </section>

            {watchlistMovies.length > 0 ? (
                <>
                    <section className="space-y-4 rounded-2xl border border-white/5 bg-[#1a2535] p-4 sm:p-5" aria-label="Watchlist filters">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div
                                className="flex flex-wrap gap-2"
                                role="group"
                                aria-label="Filter by watch status"
                            >
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.value}
                                        type="button"
                                        aria-pressed={activeTab === tab.value}
                                        onClick={() => setActiveTab(tab.value)}
                                        className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                                            activeTab === tab.value
                                                ? 'bg-[#E50914] text-white'
                                                : 'bg-[#101827] text-gray-300 hover:bg-[#243044] hover:text-white'
                                        }`}
                                    >
                                        {tab.label}
                                        <span className="ml-2 text-xs opacity-75">{tabCounts[tab.value]}</span>
                                    </button>
                                ))}
                            </div>

                            <label className="relative block sm:w-64">
                                <span className="sr-only">Search watchlist by title</span>
                                <Search
                                    size={17}
                                    aria-hidden="true"
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                                />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search watchlist..."
                                    className="w-full rounded-lg border border-gray-600 bg-[#101827] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-gray-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                                />
                            </label>
                        </div>

                        <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                            <p className="text-sm text-gray-400" aria-live="polite">
                                Showing {visibleMovies.length} of {tabCounts[activeTab]} movies
                            </p>
                            <label className="flex items-center gap-2 text-sm text-gray-400">
                                Sort
                                <select
                                    value={sort}
                                    onChange={(event) => setSort(event.target.value)}
                                    className="rounded-lg border border-gray-600 bg-[#101827] px-2.5 py-2 text-sm text-white focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                                >
                                    <option value="recent">Recently added</option>
                                    <option value="title">Title A–Z</option>
                                    <option value="year">Release year</option>
                                </select>
                            </label>
                        </div>
                    </section>

                    {visibleMovies.length > 0 ? (
                        <section aria-label="Watchlist movies">
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                {visibleMovies.map((movie) => (
                                    <MovieCard key={movie.id} movie={movie} />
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
                    {movies.length === 0 ? (
                        <>
                            <Film size={36} className="mx-auto text-gray-500" aria-hidden="true" />
                            <h3 className="mt-4 font-semibold text-white">No movies in your collection yet</h3>
                            <p className="mt-1 text-sm text-gray-400">
                                Add a movie and set it to Planned or Watching to see it here.
                            </p>
                            <Link
                                to="/movies/new"
                                className="mt-5 inline-flex rounded-lg bg-[#E50914] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
                            >
                                Add a movie
                            </Link>
                        </>
                    ) : (
                        <>
                            <Clapperboard size={36} className="mx-auto text-gray-500" aria-hidden="true" />
                            <h3 className="mt-4 font-semibold text-white">Your watchlist is clear</h3>
                            <p className="mt-1 text-sm text-gray-400">
                                Movies you mark as Planned or Watching will appear here.
                            </p>
                            <Link
                                to="/movies"
                                className="mt-5 inline-flex rounded-lg border border-gray-600 px-4 py-2 text-sm font-medium text-gray-200 transition-colors hover:bg-white/5"
                            >
                                Browse all movies
                            </Link>
                        </>
                    )}
                </div>
            )}
        </div>
    )
}

export default Watchlist
