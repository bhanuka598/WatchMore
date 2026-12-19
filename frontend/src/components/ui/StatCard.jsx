function StatCard({ title, value, icon }) {

    const Icon = icon

    return (
        <div className="p-5 bg-[#243044] hover:bg-[#303e55] text-white space-y-3 rounded-xl transition-colors duration-200">
            <Icon size={24} />

            <h2 className="text-3xl font-bold">{value}</h2>

            <h5 className="text-gray-400">{title}</h5>
        </div>
    )
}

export default StatCard