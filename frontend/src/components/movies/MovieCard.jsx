import { useState } from 'react'
import { Film, Heart, Star } from 'lucide-react'

function MovieCard({ movie }) {
    const [posterFailed, setPosterFailed] = useState(false)
    const hasRating = movie.rating !== '' && movie.rating != null
    const statusLabels = {
        PLANNED: 'Planned',
        PENDING: 'Planned',
        WATCHING: 'Watching',
        WATCHED: 'Watched',
    }
    const status = statusLabels[movie.status?.toUpperCase()] || movie.status?.toLowerCase()

    return (
        <article className="overflow-hidden rounded-xl border border-white/5 bg-[#1a2535]">
            <div className="relative aspect-[2/3] bg-[#243044]">
                {movie.posterUrl && !posterFailed ? (
                    <img
                        src={movie.posterUrl}
                        alt={`${movie.title} poster`}
                        loading="lazy"
                        onError={() => setPosterFailed(true)}
                        className="h-full w-full object-cover"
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
                {movie.isFavorite && (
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
            </div>
        </article>
    )
}

export default MovieCard