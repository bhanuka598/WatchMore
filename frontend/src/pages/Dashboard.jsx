import { Film, Eye, Bookmark, Heart } from 'lucide-react'
import StatCard from "../components/ui/StatCard"

function Dashboard() {
    return (
        <div>
            <p className="mt-2 mb-6 text-gray-400">
                Welcome to your movie collection.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard title="Total Movies" value={24} icon={Film} />
                <StatCard title="Watched" value={16} icon={Eye} />
                <StatCard title="Watchlist" value={8} icon={Bookmark} />
                <StatCard title="Favorites" value={5} icon={Heart} />
            </div>
        </div>
    )
}

export default Dashboard