import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'

function MainLayout() {

    const location = useLocation()

    const pageTitles = {
        '/': 'Dashboard',
        '/movies/new': 'Add Movie',
        '/movies': 'All Movies',
        '/watchlist': 'Watchlist',
        '/watched': 'Watched',
        '/favorites': 'Favorites',
        '/statistics': 'Statistics',
    }

    const title = location.pathname.endsWith('/edit')
        ? 'Edit Movie'
        : pageTitles[location.pathname] || (
        location.pathname.startsWith('/movies/') ? 'Movie Details' : 'Movie Watchlist'
    )

    return (
        <div className="flex min-h-screen bg-[#101827]">

            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <main className='flex-1 min-w-0 p-6 text-white'>

                {/* Header */}
                <Header
                    title={title}
                    showAddMovie={location.pathname !== '/movies/new' && !location.pathname.endsWith('/edit')}
                />

                {/* Page Content */}
                <Outlet />
                
            </main>

        </div>
    )
}

export default MainLayout