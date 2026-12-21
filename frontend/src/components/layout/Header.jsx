import { Menu, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

function Header({ title, showAddMovie = true, onMenuClick, isMenuOpen = false }) {
    return (
        <header className="mb-6 flex min-h-11 items-center justify-between gap-3 sm:mb-8">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <button
                    type="button"
                    aria-label="Open navigation menu"
                    aria-expanded={isMenuOpen}
                    aria-controls="primary-navigation"
                    onClick={onMenuClick}
                    className="shrink-0 rounded-lg p-2 text-gray-300 transition-colors hover:bg-[#243044] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:hidden"
                >
                    <Menu size={21} aria-hidden="true" />
                </button>
                <h1 className="truncate text-xl font-bold text-white sm:text-2xl">
                    {title}
                </h1>
            </div>

            {showAddMovie && (
                <Link
                    to="/movies/new"
                    aria-label="Add movie"
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#E50914] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-4"
                >
                    <Plus size={18} />
                    <span className="hidden sm:inline">Add Movie</span>
                </Link>
            )}
        </header>
    )
}

export default Header