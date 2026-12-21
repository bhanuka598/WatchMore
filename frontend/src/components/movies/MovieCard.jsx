import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Film, Heart, Star } from 'lucide-react'

function MovieCard({
    movie,
    showWatchedDate = false,
    onToggleFavorite,
    isFavoriteUpdating = false,
}) {
    const [posterFailed, setPosterFailed] = useState(false)
    const hasRating = movie.rating !== '' && movie.rating != null
    const isDateOnly = typeof movie.watchedDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(movie.watchedDate)
    const watchedDate = movie.watchedDate
        ? new Date(isDateOnly ? `${movie.watchedDate}T00:00:00` : movie.watchedDate)
        : null
    const formattedWatchedDate = watchedDate && !Number.isNaN(watchedDate.getTime())
        ? new Intl.DateTimeFormat(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        }).format(watchedDate)
        : null
    const statusLabels = {
        PLANNED: 'Planned',
        PENDING: 'Planned',
        WATCHING: 'Watching',
        WATCHED: 'Watched',
    }
    const status = statusLabels[movie.status?.toUpperCase()] || movie.status?.toLowerCase()

    return (
        <article className="relative overflow-hidden rounded-xl border border-white/5 bg-[#1a2535] transition-colors hover:border-white/15">
            <Link
                to={`/movies/${encodeURIComponent(movie.id)}`}
                aria-label={`View details for ${movie.title}`}
                className="group block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E50914]"
            >
                <div className="relative aspect-[2/3] bg-[#243044]">
                    {movie.posterUrl && !posterFailed ? (
                        <img
                            src={movie.posterUrl}
                            alt={`${movie.title} poster`}
                            loading="lazy"
                            onError={() => setPosterFailed(true)}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                    ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-3 text-gray-500">
                            <Film size={36} aria-hidden="true" />
                            <span className="text-sm">No poster</span>
                        </div>
                    )}

                    {status && (
                        <span className="absolute left-3 top-3 rounded-full bg-[#101827]/90 px-3 py-1 text-xs text-gray-100">
                            {status}
                        </span>
                    )}
                    {movie.isFavorite && !onToggleFavorite && (
                        <Heart
                            size={18}
                            fill="currentColor"
                            aria-label="Favorite"
                            className="absolute right-3 top-3 text-[#E50914]"
                        />
                    )}
                </div>

                <div className="space-y-2 p-4">
                    <h3 className="truncate font-semibold text-white" title={movie.title}>
                        {movie.title}
                    </h3>
                    <p className="truncate text-sm text-gray-400">
                        {[movie.releaseYear, movie.genre, movie.duration && `${movie.duration} min`]
                            .filter(Boolean)
                            .join(' · ') || 'Movie details unavailable'}
                    </p>
                    {hasRating && (
                        <p className="flex items-center gap-1.5 text-sm text-gray-200">
                            <Star size={15} fill="currentColor" className="text-[#FACC15]" />
                            {movie.rating} / 10
                        </p>
                    )}
                    {showWatchedDate && formattedWatchedDate && (
                        <p className="flex items-center gap-1.5 text-xs text-gray-400">
                            <CalendarDays size={14} aria-hidden="true" />
                            Watched {formattedWatchedDate}
                        </p>
                    )}
                </div>
            </Link>

            {movie.isFavorite && onToggleFavorite && (
                <button
                    type="button"
                    aria-label={`Remove ${movie.title} from favorites`}
                    title="Remove from favorites"
                    disabled={isFavoriteUpdating}
                    onClick={() => onToggleFavorite(movie)}
                    className="absolute right-3 top-3 z-10 rounded-full bg-[#101827]/90 p-2 text-[#E50914] transition-colors hover:bg-[#E50914] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-60"
                >
                    <Heart size={18} fill="currentColor" aria-hidden="true" />
                </button>
            )}
        </article>
    )
}

export default MovieCard