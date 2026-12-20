import { LayoutDashboard, Film, Bookmark, Eye, Heart, ChartNoAxesColumn } from 'lucide-react'

import { NavLink } from 'react-router-dom'

const navigationItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'All Movies', path: '/movies', icon: Film },
    { name: 'Watchlist', path: '/watchlist', icon: Bookmark },
    { name: 'Watched', path: '/watched', icon: Eye },
    { name: 'Favorites', path: '/favorites', icon: Heart },
    { name: 'Statistics', path: '/statistics', icon: ChartNoAxesColumn },
]

function Sidebar() {
    return (
        <aside className='w-64 min-h-screen shrink-0 bg-[#101827] text-white p-5'>

            {/* Application Logo */}
            <div className='mb-10'>
                <h1 className='text-xl font-bold'>
                    Movie Watchlist
                </h1>
            </div>

            {/* Navigation */}
            <nav>
                <ul className='space-y-2'>

                    {navigationItems.map((item) => {
                        const Icon = item.icon

                        return (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    className={({ isActive }) =>
                                    `flex items-center gap-3 px-4 py-3 rounded-lg 
                                    transition-colors ${
                                        isActive
                                            ? 'bg-[#E50914] text-white'
                                            : 'text-gray-400 hover:bg-[#243044] hover:text-white'
                                    }`
                                }
                                >
                                    <Icon size={20} />

                                    <span>{item.name}</span>
                                </NavLink>
                            </li>
                        )
                    })}
                </ul>
            </nav>
        </aside>
    )
}

export default Sidebar