import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
    ArrowLeft,
    Clock3,
    Edit3,
    Film,
    Heart,
    Star,
    Tag,
    Megaphone,
} from 'lucide-react'
import { getMovieById } from '../services/movieService'

function MovieDetails() {
    const { id } = useParams()
    const [movie, setMovie] = useState(null)
    const [posterFailed, setPosterFailed] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const requestMovie = useCallback(() => getMovieById(id), [id])

    useEffect(() => {
        let isActive = true

        requestMovie()
            .then((movieRecord) => {
                if (isActive) setMovie(movieRecord)
            })
            .catch((requestError) => {
                if (!isActive) return
                setError(
                    requestError.response?.status === 404
                        ? 'This movie could not be found. It may have been removed.'
                        : 'Could not load this movie. Check the backend connection and try again.',
                )
                console.error(requestError)
            })
            .finally(() => {
                if (isActive) setLoading(false)
            })

        return () => {
            isActive = false
        }
    }, [requestMovie])

    const retryLoading = () => {
        setLoading(true)
        setError('')
        setPosterFailed(false)
        requestMovie()
            .then((movieRecord) => setMovie(movieRecord))
            .catch((requestError) => {
                setError(
                    requestError.response?.status === 404
                        ? 'This movie could not be found. It may have been removed.'
                        : 'Could not load this movie. Check the backend connection and try again.',
                )
                console.error(requestError)
            })
            .finally(() => setLoading(false))
    }

    if (loading) {
        return (
            <p className="py-12 text-center text-gray-400" role="status">
                Loading movie details...
            </p>
        )
    }

    if (error || !movie) {
        return (
            <div className="mx-auto max-w-2xl rounded-xl bg-[#1a2535] px-6 py-10 text-center">
                <Film size={36} className="mx-auto text-gray-500" aria-hidden="true" />
                <p className="mt-4 text-red-300" role="alert">
                    {error || 'Movie details are unavailable.'}
                </p>
                {error && !error.includes('could not be found') && (
                    <button
                        type="button"
                        onClick={retryLoading}
                        className="mt-5 rounded-lg bg-[#E50914] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        Try again
                    </button>
                )}
                <div>
                    <Link
                        to="/movies"
                        className="mt-5 inline-flex items-center gap-2 rounded-lg border border-gray-600 px-4 py-2 text-sm font-medium text-gray-200 transition-colors hover:bg-white/5"
                    >
                        <ArrowLeft size={16} aria-hidden="true" />
                        Back to all movies
                    </Link>
                </div>
            </div>
        )
    }

    const statusLabels = {
        PLANNED: 'Planned',
        WATCHING: 'Watching',
        WATCHED: 'Watched',
    }
    const status = statusLabels[String(movie.status || '').toUpperCase()] || movie.status
    const hasRating = movie.rating !== '' && movie.rating != null

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <Link
                to="/movies"
                className="inline-flex items-center gap-2 text-sm font-medium text-gray-300 transition-colors hover:text-white"
            >
                <ArrowLeft size={17} aria-hidden="true" />
                Back to all movies
            </Link>

            <div className="flex justify-end">
                <Link
                    to={`/movies/${encodeURIComponent(movie.id)}/edit`}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    <Edit3 size={16} aria-hidden="true" />
                    Edit movie
                </Link>
            </div>

            <article className="overflow-hidden rounded-2xl border border-white/5 bg-[#1a2535]">
                <div className="grid md:grid-cols-[minmax(220px,320px)_1fr]">
                    <div className="flex min-h-72 items-center justify-center bg-[#101827] p-4 md:min-h-[520px]">
                        {movie.posterUrl && !posterFailed ? (
                            <img
                                src={movie.posterUrl}
                                alt={`${movie.title} poster`}
                                onError={() => setPosterFailed(true)}
                                className="max-h-[70vh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
                            />
                        ) : (
                            <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-gray-500">
                                <Film size={48} aria-hidden="true" />
                                <span>No poster available</span>
                            </div>
                        )}
                    </div>

                    <div className="space-y-7 p-5 sm:p-8">
                        <div>
                            <div className="mb-3 flex flex-wrap items-center gap-2">
                                {status && (
                                    <span className="rounded-full bg-[#243044] px-3 py-1 text-xs font-medium text-gray-200">
                                        {status}
                                    </span>
                                )}
                                {movie.isFavorite && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E50914]/15 px-3 py-1 text-xs font-medium text-red-300">
                                        <Heart size={13} fill="currentColor" aria-hidden="true" />
                                        Favorite
                                    </span>
                                )}
                            </div>
                            <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl">
                                {movie.title}
                            </h2>
                            <p className="mt-3 text-gray-400">
                                {[movie.releaseYear, movie.genre].filter(Boolean).join(' · ') || 'Movie details'}
                            </p>

                            <div className="mt-5 flex flex-wrap gap-3">
                                {hasRating && (
                                    <span className="inline-flex items-center gap-2 rounded-lg bg-[#101827] px-3 py-2 text-sm text-white">
                                        <Star size={16} fill="currentColor" className="text-[#FACC15]" aria-hidden="true" />
                                        {movie.rating} / 10
                                    </span>
                                )}
                                {movie.duration && (
                                    <span className="inline-flex items-center gap-2 rounded-lg bg-[#101827] px-3 py-2 text-sm text-gray-200">
                                        <Clock3 size={16} className="text-gray-400" aria-hidden="true" />
                                        {movie.duration} min
                                    </span>
                                )}
                                {movie.genre && (
                                    <span className="inline-flex items-center gap-2 rounded-lg bg-[#101827] px-3 py-2 text-sm text-gray-200">
                                        <Tag size={16} className="text-gray-400" aria-hidden="true" />
                                        {movie.genre}
                                    </span>
                                )}
                                {movie.director && (
                                    <span className="inline-flex items-center gap-2 rounded-lg bg-[#101827] px-3 py-2 text-sm text-gray-200">
                                        <Megaphone size={16} className="text-gray-400" aria-hidden="true" />
                                        Directed by: {movie.director}
                                    </span>
                                )}
                            </div>
                        </div>

                        <section aria-labelledby="movie-description-heading">
                            <h3 id="movie-description-heading" className="font-semibold text-white">Overview</h3>
                            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-300">
                                {movie.description || 'No description provided.'}
                            </p>
                        </section>

                        <section
                            aria-labelledby="movie-review-heading"
                            className="rounded-xl border-l-2 border-[#E50914] bg-[#101827] p-4"
                        >
                            <h3 id="movie-review-heading" className="font-semibold text-white">Your review</h3>
                            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-300">
                                {movie.review || 'No review added yet.'}
                            </p>
                        </section>
                    </div>
                </div>
            </article>
        </div>
    )
}

export default MovieDetails
