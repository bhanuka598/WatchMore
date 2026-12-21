import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'

function MainLayout() {
    const location = useLocation()
    const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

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

    useEffect(() => {
        if (!isMobileNavOpen) return undefined

        const closeOnEscape = (event) => {
            if (event.key === 'Escape') setIsMobileNavOpen(false)
        }

        document.addEventListener('keydown', closeOnEscape)
        return () => document.removeEventListener('keydown', closeOnEscape)
    }, [isMobileNavOpen])

    return (
        <div className="min-h-screen bg-[#101827] lg:flex">
            <Sidebar
                isOpen={isMobileNavOpen}
                onClose={() => setIsMobileNavOpen(false)}
            />

            <main className="min-w-0 flex-1 p-4 text-white sm:p-6">
                <Header
                    title={title}
                    showAddMovie={location.pathname !== '/movies/new' && !location.pathname.endsWith('/edit')}
                    onMenuClick={() => setIsMobileNavOpen(true)}
                    isMenuOpen={isMobileNavOpen}
                />
                <Outlet />
            </main>
        </div>
    )
}

export default MainLayout