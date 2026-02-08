import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const Layout = () => {
    return (
        <div className="min-h-screen bg-dark-950 flex flex-col">
            <Navbar />
            <main className="flex-1 pt-20 px-4 sm:px-6 lg:px-8 pb-8 transition-all duration-300">
                <div className="max-w-7xl mx-auto  ml-[200px] w-full">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
