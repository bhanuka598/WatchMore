import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Clock3, Film, Heart, Star } from 'lucide-react'
import { createMovie, getMovieById, updateMovie } from '../services/movieService'

const initialForm = {
    title: '',
    releaseYear: '',
    genre: '',
    duration: '',
    director: '',
    posterUrl: '',
    description: '',
    status: 'PLANNED',
    rating: '',
    review: '',
    isFavorite: false,
    watchedDate: '',
}

const statuses = [
    { value: 'PLANNED', label: 'Planned', description: 'Want to watch' },
    { value: 'WATCHING', label: 'Watching', description: 'Currently watching' },
    { value: 'WATCHED', label: 'Watched', description: 'Already finished' },
]

function getToday() {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
}

function getDateInputValue(value) {
    if (typeof value !== 'string' || !value) return ''

    return value.match(/^\d{4}-\d{2}-\d{2}/)?.[0] || ''
}

function mapMovieToForm(movie) {
    const status = String(movie.status || '').toUpperCase()

    return {
        title: movie.title || '',
        releaseYear: movie.releaseYear == null ? '' : String(movie.releaseYear),
        genre: movie.genre || '',
        duration: movie.duration == null ? '' : String(movie.duration),
        director: movie.director || '',
        posterUrl: movie.posterUrl || '',
        description: movie.description || '',
        status: status === 'PENDING' ? 'PLANNED' : status || 'PLANNED',
        rating: movie.rating == null ? '' : String(movie.rating),
        review: movie.review || '',
        isFavorite: movie.isFavorite === true,
        watchedDate: getDateInputValue(movie.watchedDate),
    }
}

function AddMovie() {
    const { id } = useParams()
    const navigate = useNavigate()
    const isEditing = Boolean(id)
    const [form, setForm] = useState(initialForm)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isLoadingMovie, setIsLoadingMovie] = useState(Boolean(id))
    const [posterFailed, setPosterFailed] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const requestMovie = useCallback(() => getMovieById(id), [id])

    useEffect(() => {
        if (!isEditing) return undefined

        let isActive = true
        requestMovie()
            .then((movie) => {
                if (isActive) setForm(mapMovieToForm(movie))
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
                if (isActive) setIsLoadingMovie(false)
            })

        return () => {
            isActive = false
        }
    }, [isEditing, requestMovie])

    const retryLoadingMovie = () => {
        setIsLoadingMovie(true)
        setError('')
        requestMovie()
            .then((movie) => setForm(mapMovieToForm(movie)))
            .catch((requestError) => {
                setError(
                    requestError.response?.status === 404
                        ? 'This movie could not be found. It may have been removed.'
                        : 'Could not load this movie. Check the backend connection and try again.',
                )
                console.error(requestError)
            })
            .finally(() => setIsLoadingMovie(false))
    }

    const updateField = (event) => {
        const { name, value, type, checked } = event.target
        const nextValue = type === 'checkbox' ? checked : value

        setForm((currentForm) => ({
            ...currentForm,
            [name]: nextValue,
            ...(name === 'status' && value === 'WATCHED' && !currentForm.watchedDate
                ? { watchedDate: getToday() }
                : {}),
        }))

        if (name === 'posterUrl') setPosterFailed(false)
        if (error) setError('')
        if (success) setSuccess('')
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setSuccess('')

        if (!form.title.trim()) {
            setError('Enter a movie title to continue.')
            return
        }

        setIsSubmitting(true)

        const movie = {
            title: form.title.trim(),
            releaseYear: form.releaseYear ? Number(form.releaseYear) : '',
            genre: form.genre.trim(),
            duration: form.duration ? Number(form.duration) : '',
            director: form.director.trim(),
            posterUrl: form.posterUrl.trim(),
            description: form.description.trim(),
            status: form.status,
            rating: form.rating ? Number(form.rating) : '',
            review: form.review.trim(),
            isFavorite: form.isFavorite,
            addedDate: new Date().toISOString(),
            watchedDate: form.status === 'WATCHED' ? form.watchedDate : '',
        }

        try {
            if (isEditing) {
                await updateMovie(id, movie)
                navigate(`/movies/${encodeURIComponent(id)}`)
            } else {
                await createMovie({
                    ...movie,
                    id: crypto.randomUUID(),
                    addedDate: new Date().toISOString(),
                })
                setForm(initialForm)
                setPosterFailed(false)
                setSuccess('Movie added. The form is ready if you want to add another.')
            }
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                `Could not ${isEditing ? 'update' : 'save'} the movie. Check the backend connection and try again.`,
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    if (isLoadingMovie) {
        return (
            <p className="py-12 text-center text-gray-400" role="status">
                Loading movie details...
            </p>
        )
    }

    if (isEditing && error && !form.title) {
        return (
            <div className="mx-auto max-w-2xl rounded-xl bg-[#1a2535] px-6 py-10 text-center">
                <p className="text-red-300" role="alert">{error}</p>
                {!error.includes('could not be found') && (
                    <button
                        type="button"
                        onClick={retryLoadingMovie}
                        className="mt-5 rounded-lg bg-[#E50914] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
                    >
                        Try again
                    </button>
                )}
                <div>
                    <Link
                        to="/movies"
                        className="mt-5 inline-flex rounded-lg border border-gray-600 px-4 py-2 text-sm font-medium text-gray-200 transition-colors hover:bg-white/5"
                    >
                        Back to all movies
                    </Link>
                </div>
            </div>
        )
    }

    const inputClassName = 'mt-2 w-full rounded-lg border border-gray-600 bg-[#101827] px-3 py-2.5 text-white placeholder:text-gray-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]'
    const labelClassName = 'block text-sm font-medium text-gray-200'
    const sectionClassName = 'space-y-5 border-b border-white/10 pb-6 last:border-0 last:pb-0'

    return (
        <section className="mx-auto max-w-4xl">
            <div className="mb-6">
                <p className="mb-2 flex items-center gap-2 text-sm font-medium text-[#E50914]">
                    <Film size={16} aria-hidden="true" />
                    YOUR COLLECTION
                </p>
                <h2 className="text-2xl font-semibold text-white">
                    {isEditing ? 'Edit movie' : 'Add a movie'}
                </h2>
                <p className="mt-2 text-sm text-gray-400">
                    {isEditing
                        ? 'Update the movie information below.'
                        : 'Start with the title. You can fill in the optional details now or add them later.'}
                </p>
            </div>

            {error && (
                <p className="mb-5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300" role="alert">
                    {error}
                </p>
            )}
            {success && (
                <p className="mb-5 rounded-lg border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-300" role="status">
                    {success}
                </p>
            )}

            <form
                onSubmit={handleSubmit}
                className="space-y-6 rounded-2xl border border-white/5 bg-[#1a2535] p-5 sm:p-8"
            >
                <section className={sectionClassName} aria-labelledby="movie-info-heading">
                    <div>
                        <h3 id="movie-info-heading" className="font-semibold text-white">Movie details</h3>
                        <p className="mt-1 text-sm text-gray-400">
                            Only the title is required. Everything else is optional.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <label className={`${labelClassName} sm:col-span-2`}>
                            Title <span className="text-[#E50914]" aria-hidden="true">*</span>
                            <input
                                autoFocus
                                required
                                maxLength={150}
                                name="title"
                                value={form.title}
                                onChange={updateField}
                                placeholder="e.g. The Grand Budapest Hotel"
                                className={inputClassName}
                            />
                        </label>

                        <label className={labelClassName}>
                            Genre
                            <input
                                name="genre"
                                value={form.genre}
                                onChange={updateField}
                                placeholder="e.g. Comedy, Drama"
                                className={inputClassName}
                            />
                        </label>

                        <label className={labelClassName}>
                            Release year
                            <input
                                type="number"
                                min="1888"
                                max={new Date().getFullYear() + 10}
                                name="releaseYear"
                                value={form.releaseYear}
                                onChange={updateField}
                                placeholder="e.g. 2014"
                                className={inputClassName}
                            />
                        </label>

                        <label className={labelClassName}>
                            Director
                            <input
                                name="director"
                                value={form.director}
                                onChange={updateField}
                                placeholder="Director name"
                                className={inputClassName}
                            />
                        </label>

                        <label className={labelClassName}>
                            Runtime
                            <span className="sr-only"> in minutes</span>
                            <div className="relative">
                                <Clock3 size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="number"
                                    min="1"
                                    name="duration"
                                    value={form.duration}
                                    onChange={updateField}
                                    placeholder="e.g. 120"
                                    className={`${inputClassName} pl-9 pr-16`}
                                />
                                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                                    minutes
                                </span>
                            </div>
                        </label>

                        <label className={labelClassName}>
                            Poster image URL
                            <input
                                type="url"
                                name="posterUrl"
                                value={form.posterUrl}
                                onChange={updateField}
                                placeholder="https://..."
                                className={inputClassName}
                            />
                            <span className="mt-1 block text-xs font-normal text-gray-500">
                                Optional. Paste a direct link to an image.
                            </span>
                        </label>

                        {form.posterUrl && (
                            <div className="sm:col-span-2">
                                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
                                    Poster preview
                                </p>
                                {posterFailed ? (
                                    <p className="rounded-lg bg-[#101827] px-4 py-3 text-sm text-gray-400" role="status">
                                        That image could not be loaded. Check the URL or leave it blank.
                                    </p>
                                ) : (
                                    <img
                                        src={form.posterUrl}
                                        alt={form.title ? `${form.title} poster preview` : 'Movie poster preview'}
                                        onError={() => setPosterFailed(true)}
                                        className="h-48 w-32 rounded-lg bg-[#101827] object-cover"
                                    />
                                )}
                            </div>
                        )}

                        <label className={`${labelClassName} sm:col-span-2`}>
                            Description
                            <textarea
                                rows="3"
                                maxLength={1000}
                                name="description"
                                value={form.description}
                                onChange={updateField}
                                placeholder="A short summary of the movie"
                                className={inputClassName}
                            />
                        </label>
                    </div>
                </section>

                <section className={sectionClassName} aria-labelledby="watch-status-heading">
                    <div>
                        <h3 id="watch-status-heading" className="font-semibold text-white">Your watch status</h3>
                        <p className="mt-1 text-sm text-gray-400">
                            You can update this any time.
                        </p>
                    </div>

                    <fieldset>
                        <legend className="sr-only">Choose a watch status</legend>
                        <div className="grid gap-3 sm:grid-cols-3">
                            {statuses.map((status) => {
                                const isSelected = form.status === status.value

                                return (
                                    <label
                                        key={status.value}
                                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                                            isSelected
                                                ? 'border-[#E50914] bg-[#E50914]/10'
                                                : 'border-gray-600 hover:border-gray-400'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="status"
                                            value={status.value}
                                            checked={isSelected}
                                            onChange={updateField}
                                            className="mt-1 accent-[#E50914]"
                                        />
                                        <span>
                                            <span className="block text-sm font-medium text-white">{status.label}</span>
                                            <span className="mt-1 block text-xs text-gray-400">{status.description}</span>
                                        </span>
                                    </label>
                                )
                            })}
                        </div>
                    </fieldset>

                    <div className="grid gap-5 sm:grid-cols-2">
                        {form.status === 'WATCHED' && (
                            <label className={labelClassName}>
                                Date watched
                                <input
                                    type="date"
                                    required
                                    max={getToday()}
                                    name="watchedDate"
                                    value={form.watchedDate}
                                    onChange={updateField}
                                    className={inputClassName}
                                />
                            </label>
                        )}

                        <label className={labelClassName}>
                            Your rating
                            <div className="relative">
                                <Star
                                    size={16}
                                    aria-hidden="true"
                                    fill="currentColor"
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#FACC15]"
                                />
                                <input
                                    type="number"
                                    min="1"
                                    max="10"
                                    step="1"
                                    name="rating"
                                    value={form.rating}
                                    onChange={updateField}
                                    placeholder="1 to 10 (optional)"
                                    className={`${inputClassName} pl-9`}
                                />
                            </div>
                            <span className="mt-1 block text-xs font-normal text-gray-500">
                                Rate it from 1 to 10.
                            </span>
                        </label>

                        <label className={`${labelClassName} sm:col-span-2`}>
                            Your review
                            <textarea
                                rows="4"
                                maxLength={2000}
                                name="review"
                                value={form.review}
                                onChange={updateField}
                                placeholder="What did you think? Your review is just for you."
                                className={inputClassName}
                            />
                        </label>
                    </div>
                </section>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-600 p-4 transition-colors hover:border-gray-400">
                    <input
                        type="checkbox"
                        name="isFavorite"
                        checked={form.isFavorite}
                        onChange={updateField}
                        className="h-4 w-4 accent-[#E50914]"
                    />
                    <Heart size={18} aria-hidden="true" className="text-[#E50914]" />
                    <span>
                        <span className="block text-sm font-medium text-white">Add to favorites</span>
                        <span className="mt-1 block text-xs text-gray-400">
                            Keep this movie in your favorites list.
                        </span>
                    </span>
                </label>

                <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                    <Link
                        to={isEditing ? `/movies/${encodeURIComponent(id)}` : '/'}
                        className="rounded-lg border border-gray-600 px-4 py-2.5 text-center text-sm font-medium text-gray-200 transition-colors hover:bg-white/5"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-lg bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting
                            ? (isEditing ? 'Updating movie...' : 'Saving movie...')
                            : (isEditing ? 'Save changes' : 'Save movie')}
                    </button>
                </div>
            </form>
        </section>
    )
}

export default AddMovie
