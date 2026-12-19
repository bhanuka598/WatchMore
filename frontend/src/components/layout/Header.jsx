import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

function Header({ title }) {
    return (
        <header className='flex items-center justify-between mb-8'>

            {/* Page Title */}
            <div>
                <h1 className='text-2xl font-bold text-white'>
                    {title}
                </h1>

                <p className='text-sm text-gray-400 mt-1'>
                    Manage your personal movie collection.
                </p>
            </div>

            {/* Add Movie Action */}
            <Link
                to="/movies/new"
                className='flex items-center gap-2 bg-[#E50914] hover:bg-red-700 tex-white px-4 py-2 rounded-lg transition-colors'
            >
                <Plus size={18} />
                <span>Add Movie</span>
            </Link>

        </header>
    )
}

export default Header