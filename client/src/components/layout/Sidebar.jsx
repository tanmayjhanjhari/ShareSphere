import { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Home, Search, Plus, LayoutDashboard, User, Bell,
    LogOut, ChevronLeft, ChevronRight, BookOpen, Info, X, Menu
} from 'lucide-react';
import { AuthContext } from '../../contexts/AuthContext';

const navItems = [
    { icon: Home, label: 'Home', path: '/dashboard' },
    { icon: Search, label: 'Browse Resources', path: '/browse' },
    { icon: Plus, label: 'Share Resource', path: '/add-resource' },
    { icon: LayoutDashboard, label: 'My Requests', path: '/dashboard?tab=requests' },
    { icon: Bell, label: 'Notifications', path: '/notifications' },
    { icon: User, label: 'Profile', path: '/profile' },
    { icon: Info, label: 'About', path: '/about' },
];

const Sidebar = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useContext(AuthContext);

    const handleLogout = () => {
        logout();
        navigate('/');
        setMobileOpen(false);
    };

    const isActive = (path) => {
        const basePath = path.split('?')[0];
        return location.pathname === basePath;
    };

    const SidebarContent = () => (
        <div className="flex flex-col h-full">
            {/* Logo */}
            <Link
                to={user ? '/dashboard' : '/'}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-5 border-b border-white/10 hover:bg-white/5 transition-colors ${collapsed ? 'justify-center' : ''}`}
            >
                {/* SVG Network Logo */}
                <div className="w-9 h-9 flex-shrink-0">
                    <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#2563EB" />
                                <stop offset="100%" stopColor="#EF4444" />
                            </linearGradient>
                        </defs>
                        <circle cx="18" cy="8" r="4" fill="url(#logoGrad)" />
                        <circle cx="6" cy="26" r="4" fill="url(#logoGrad)" />
                        <circle cx="30" cy="26" r="4" fill="url(#logoGrad)" />
                        <line x1="18" y1="12" x2="6" y2="22" stroke="url(#logoGrad)" strokeWidth="2" strokeLinecap="round" />
                        <line x1="18" y1="12" x2="30" y2="22" stroke="url(#logoGrad)" strokeWidth="2" strokeLinecap="round" />
                        <line x1="10" y1="26" x2="26" y2="26" stroke="url(#logoGrad)" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                </div>
                {!collapsed && (
                    <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                    >
                        <span className="text-white font-bold text-lg tracking-tight">
                            Share<span className="text-red-400">Sphere</span>
                        </span>
                    </motion.div>
                )}
            </Link>

            {/* Nav Items */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto no-scrollbar">
                {navItems.map(({ icon: Icon, label, path }) => {
                    const active = isActive(path);
                    return (
                        <Link
                            key={path}
                            to={path}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                                ${active
                                    ? 'bg-blue-600/20 text-blue-300 border-l-2 border-blue-400'
                                    : 'text-slate-400 hover:text-white hover:bg-white/8'
                                }
                                ${collapsed ? 'justify-center' : ''}
                            `}
                        >
                            <Icon size={18} className={`flex-shrink-0 ${active ? 'text-blue-400' : 'group-hover:text-white'}`} />
                            {!collapsed && (
                                <span className="text-sm font-medium">{label}</span>
                            )}
                            {collapsed && (
                                <div className="absolute left-full ml-3 px-2 py-1 bg-slate-700 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none z-50 transition-opacity">
                                    {label}
                                </div>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* User section */}
            <div className="border-t border-white/10 p-3">
                {user && (
                    <div className={`flex items-center gap-3 px-2 py-2 mb-2 ${collapsed ? 'justify-center' : ''}`}>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>
                        {!collapsed && (
                            <div className="overflow-hidden">
                                <p className="text-white text-sm font-medium truncate">{user.name}</p>
                                <p className="text-slate-400 text-xs truncate">{user.email}</p>
                            </div>
                        )}
                    </div>
                )}
                <button
                    onClick={handleLogout}
                    className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all group ${collapsed ? 'justify-center' : ''}`}
                >
                    <LogOut size={18} className="flex-shrink-0" />
                    {!collapsed && <span className="text-sm font-medium">Log Out</span>}
                </button>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <motion.aside
                animate={{ width: collapsed ? 64 : 240 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="hidden lg:flex flex-col bg-sidebar h-screen sticky top-0 flex-shrink-0 overflow-hidden"
            >
                <SidebarContent />
                {/* Collapse Button */}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="absolute top-1/2 -right-3 w-6 h-6 bg-slate-700 border border-slate-600 rounded-full flex items-center justify-center text-slate-300 hover:text-white transition-colors z-10"
                >
                    {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
                </button>
            </motion.aside>

            {/* Mobile Sidebar overlay */}
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMobileOpen(false)}
                            className="lg:hidden fixed inset-0 bg-black/60 z-40"
                        />
                        <motion.aside
                            initial={{ x: -280 }}
                            animate={{ x: 0 }}
                            exit={{ x: -280 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="lg:hidden fixed left-0 top-0 bottom-0 w-64 bg-sidebar z-50 flex flex-col"
                        >
                            <button
                                onClick={() => setMobileOpen(false)}
                                className="absolute top-4 right-4 text-slate-400 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                            <SidebarContent />
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default Sidebar;
