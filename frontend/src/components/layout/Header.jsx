import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

function Header({ title, showAddMovie = true }) {
    return (
        <header className='flex items-center justify-between mb-8'>

            {/* Page Title */}
            <div>
                <h1 className='text-2xl font-bold text-white'>
                    {title}
                </h1>
            </div>

            {/* Add Movie Action */}
            {showAddMovie && (
                <Link
                    to="/movies/new"
                    className='flex items-center gap-2 bg-[#E50914] hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors'
                >
                    <Plus size={18} />
                    <span>Add Movie</span>
                </Link>
            )}

        </header>
    )
}

export default Header