import { useCallback, useEffect, useState } from 'react'
import { Clock3, Film, Heart, Star, TrendingUp } from 'lucide-react'
import { getMovies, getMoviesStatistics } from '../services/movieService'

function normalizeStatus(status) {
    return String(status || '').trim().toUpperCase()
}

function parseLocalDate(value) {
    if (typeof value !== 'string' || !value) return null

    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
    const date = new Date(dateOnly ? `${value}T00:00:00` : value)

    return Number.isNaN(date.getTime()) ? null : date
}

function Statistics() {
    const [stats, setStats] = useState(null)
    const [movies, setMovies] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const requestStatistics = useCallback(
        () => Promise.all([getMoviesStatistics(), getMovies()]),
        [],
    )

    useEffect(() => {
        let isActive = true

        requestStatistics()
            .then(([statistics, movieRecords]) => {
                if (!Array.isArray(movieRecords)) {
                    throw new Error('The movies response was not a list.')
                }
                if (!isActive) return
                setStats(statistics)
                setMovies(movieRecords)
            })
            .catch((requestError) => {
                if (!isActive) return
                setError('Could not load your statistics. Check the backend connection and try again.')
                console.error(requestError)
            })
            .finally(() => {
                if (isActive) setLoading(false)
            })

        return () => {
            isActive = false
        }
    }, [requestStatistics])

    const retryLoading = () => {
        setLoading(true)
        setError('')
        requestStatistics()
            .then(([statistics, movieRecords]) => {
                if (!Array.isArray(movieRecords)) {
                    throw new Error('The movies response was not a list.')
                }
                setStats(statistics)
                setMovies(movieRecords)
            })
            .catch((requestError) => {
                setError('Could not load your statistics. Check the backend connection and try again.')
                console.error(requestError)
            })
            .finally(() => setLoading(false))
    }

    const watchedMovies = movies.filter((movie) => normalizeStatus(movie.status) === 'WATCHED')
    const ratedMovies = movies.filter(
        (movie) => movie.rating !== '' && movie.rating != null && Number.isFinite(Number(movie.rating)),
    )
    const averageRating = ratedMovies.length
        ? (ratedMovies.reduce((total, movie) => total + Number(movie.rating), 0) / ratedMovies.length).toFixed(1)
        : '—'
    const totalMinutes = watchedMovies.reduce((total, movie) => {
        const duration = Number(movie.duration)
        return total + (Number.isFinite(duration) && duration > 0 ? duration : 0)
    }, 0)
    const totalWatchTime = totalMinutes > 0
        ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`
        : '—'

    const genreCounts = new Map()
    movies.forEach((movie) => {
        String(movie.genre || '')
            .split(',')
            .map((genre) => genre.trim())
            .filter(Boolean)
            .forEach((genre) => {
                genreCounts.set(genre, (genreCounts.get(genre) || 0) + 1)
            })
    })
    const genres = [...genreCounts.entries()]
        .map(([genre, count]) => ({ genre, count }))
        .sort((first, second) => second.count - first.count || first.genre.localeCompare(second.genre))
    const maxGenreCount = Math.max(1, ...genres.map((item) => item.count))

    const monthlyCounts = new Map()
    watchedMovies.forEach((movie) => {
        const date = parseLocalDate(movie.watchedDate)
        if (!date) return

        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        const current = monthlyCounts.get(key) || { date, count: 0 }
        current.count += 1
        monthlyCounts.set(key, current)
    })
    const monthlyActivity = [...monthlyCounts.entries()]
        .sort(([first], [second]) => first.localeCompare(second))
        .slice(-6)
        .map(([, item]) => ({
            ...item,
            label: new Intl.DateTimeFormat(undefined, {
                month: 'short',
                year: '2-digit',
            }).format(item.date),
        }))
    const maxMonthlyCount = Math.max(1, ...monthlyActivity.map((item) => item.count))

    if (loading) {
        return (
            <p className="py-12 text-center text-gray-400" role="status">
                Loading your statistics...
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

    const summaryCards = [
        { title: 'Total movies', value: stats.totalMovies, icon: Film, color: 'text-[#E50914]' },
        { title: 'Watched', value: stats.totalWatchedMovies, icon: TrendingUp, color: 'text-emerald-400' },
        { title: 'Average rating', value: averageRating === '—' ? averageRating : `${averageRating} / 10`, icon: Star, color: 'text-[#FACC15]' },
        { title: 'Total watch time', value: totalWatchTime, icon: Clock3, color: 'text-sky-400' },
    ]

    return (
        <div className="space-y-6">
            <section className="rounded-2xl bg-gradient-to-r from-[#243044] to-[#1a2535] p-5 sm:p-7">
                <div className="flex items-start gap-4">
                    <div className="rounded-xl bg-[#E50914]/15 p-3 text-[#E50914]">
                        <TrendingUp size={24} aria-hidden="true" />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-white">Your viewing insights</h2>
                        <p className="mt-1 text-sm text-gray-300">
                            A look at your collection, favorite genres, and viewing history.
                        </p>
                    </div>
                </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Collection statistics">
                {summaryCards.map(({ title, value, icon: Icon, color }) => (
                    <div key={title} className="rounded-xl border border-white/5 bg-[#1a2535] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-400">{title}</p>
                            <Icon size={19} className={color} aria-hidden="true" />
                        </div>
                        <p className="mt-3 text-2xl font-bold text-white">{value}</p>
                    </div>
                ))}
            </section>

            <section className="grid gap-6 xl:grid-cols-2">
                <div className="rounded-2xl border border-white/5 bg-[#1a2535] p-5 sm:p-6">
                    <div className="mb-5">
                        <h3 className="font-semibold text-white">Genre distribution</h3>
                        <p className="mt-1 text-sm text-gray-400">
                            Movies in your collection by genre.
                        </p>
                    </div>

                    {genres.length > 0 ? (
                        <div className="space-y-4" role="list" aria-label="Movie counts by genre">
                            {genres.map(({ genre, count }) => (
                                <div key={genre} role="listitem">
                                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                                        <span className="truncate text-gray-200">{genre}</span>
                                        <span className="shrink-0 text-gray-400">
                                            {count} {count === 1 ? 'movie' : 'movies'}
                                        </span>
                                    </div>
                                    <div
                                        className="h-2 overflow-hidden rounded-full bg-[#101827]"
                                        role="progressbar"
                                        aria-label={`${genre}: ${count} movies`}
                                        aria-valuemin={0}
                                        aria-valuemax={maxGenreCount}
                                        aria-valuenow={count}
                                    >
                                        <div
                                            className="h-full rounded-full bg-[#E50914]"
                                            style={{ width: `${(count / maxGenreCount) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="rounded-lg bg-[#101827] px-4 py-6 text-center text-sm text-gray-400">
                            Add genres to your movies to see the distribution.
                        </p>
                    )}
                </div>

                <div className="rounded-2xl border border-white/5 bg-[#1a2535] p-5 sm:p-6">
                    <div className="mb-5">
                        <h3 className="font-semibold text-white">Viewing activity</h3>
                        <p className="mt-1 text-sm text-gray-400">
                            Completed movies by month, based on their watched date.
                        </p>
                    </div>

                    {monthlyActivity.length > 0 ? (
                        <div
                            className="grid min-h-48 grid-cols-3 items-end gap-3 sm:grid-cols-6"
                            role="img"
                            aria-label="Viewing activity by month"
                        >
                            {monthlyActivity.map(({ label, count }) => (
                                <div key={label} className="flex h-full flex-col items-center justify-end gap-2">
                                    <span className="text-xs font-medium text-gray-300">{count}</span>
                                    <div className="flex h-32 w-full items-end justify-center rounded-t-md bg-[#101827]">
                                        <div
                                            className="w-full max-w-10 rounded-t-md bg-[#E50914] transition-all"
                                            style={{ height: `${Math.max(8, (count / maxMonthlyCount) * 100)}%` }}
                                        />
                                    </div>
                                    <span className="text-xs text-gray-400">{label}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="rounded-lg bg-[#101827] px-4 py-6 text-center text-sm text-gray-400">
                            Mark movies as watched and add a watched date to see your activity here.
                        </p>
                    )}
                </div>
            </section>

            <section className="flex items-center gap-3 rounded-xl border border-white/5 bg-[#1a2535] p-5">
                <Heart size={20} className="shrink-0 text-[#E50914]" aria-hidden="true" />
                <p className="text-sm text-gray-300">
                    You have <span className="font-semibold text-white">{stats.totalFavoriteMovies}</span>
                    {' '}favorite {stats.totalFavoriteMovies === 1 ? 'movie' : 'movies'} in your collection.
                </p>
            </section>
        </div>
    )
}

export default Statistics