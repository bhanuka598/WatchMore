import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'

function MainLayout({ children, title = 'Dashboard' }) {
    return (
        <div className="flex min-h-screen bg-[#101827]">

            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <main className='flex-1 min-w-0 p-6 text-white'>

                {/* Header */}
                <Header title={title} />

                {/* Page Content */}
                {children}
                
            </main>
            
        </div>
    )
}

export default MainLayout