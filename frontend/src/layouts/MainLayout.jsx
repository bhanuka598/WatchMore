import Sidebar from '../components/layout/Sidebar';

function MainLayout({ children }) {
    return (
        <div className="flex min-h-screen bg-[#101827]">

            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <main className='flex-1 min-w-0 p-6 text-white'>

                {children}
                
            </main>
        </div>
    )
}

export default MainLayout