import { X, LayoutDashboard, Film, Bookmark, Eye, Heart, ChartNoAxesColumn } from 'lucide-react'

import { NavLink } from 'react-router-dom'

const navigationItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'All Movies', path: '/movies', icon: Film },
    { name: 'Watchlist', path: '/watchlist', icon: Bookmark },
    { name: 'Watched', path: '/watched', icon: Eye },
    { name: 'Favorites', path: '/favorites', icon: Heart },
    { name: 'Statistics', path: '/statistics', icon: ChartNoAxesColumn },
]

function Sidebar({ isOpen, onClose }) {
    return (
        <>
            {isOpen && (
                <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-black/60 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto bg-[#101827] p-5 text-white shadow-2xl transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:translate-x-0 lg:shadow-none ${
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="mb-10 flex items-center justify-between">
                    <h1 className="text-xl font-bold">
                    Movie Watchlist
                    </h1>
                    <button
                        type="button"
                        aria-label="Close navigation menu"
                        onClick={onClose}
                        className="rounded-lg p-2 text-gray-300 transition-colors hover:bg-[#243044] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:hidden"
                    >
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>

                <nav id="primary-navigation" aria-label="Main navigation">
                    <ul className="space-y-2">

                        {navigationItems.map((item) => {
                            const Icon = item.icon

                            return (
                                <li key={item.path}>
                                    <NavLink
                                        to={item.path}
                                        onClick={onClose}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 rounded-lg px-4 py-3 transition-colors ${
                                                isActive
                                                    ? 'bg-[#E50914] text-white'
                                                    : 'text-gray-400 hover:bg-[#243044] hover:text-white'
                                            }`
                                        }
                                    >
                                        <Icon size={20} aria-hidden="true" />

                                        <span>{item.name}</span>
                                    </NavLink>
                                </li>
                            )
                        })}
                    </ul>
                </nav>
            </aside>
        </>
    )
}

export default Sidebar