import { useState, useContext, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, Bell, Menu, User as UserIcon, LogOut, ChevronDown } from 'lucide-react';
import { AuthContext } from '../../contexts/AuthContext';
import api from '../../services/api';

const TopBar = ({ onMenuToggle }) => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const [searchQuery, setSearchQuery] = useState('');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [notifCount, setNotifCount] = useState(0);
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (user) {
            api.get('/notifications').then(({ data }) => {
                setNotifCount(data.filter(n => !n.read).length);
            }).catch(() => { });
        }
    }, [user]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/browse?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <header className="sticky top-0 z-30 h-16 bg-white dark:bg-dark-card border-b border-slate-200 dark:border-slate-700 flex items-center gap-4 px-4 lg:px-6 shadow-sm">
            {/* Mobile hamburger */}
            <button
                onClick={onMenuToggle}
                className="lg:hidden p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
                <Menu size={20} />
            </button>

            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1 max-w-xl">
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search resources, communities..."
                        className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-700 border border-transparent focus:border-blue-400 dark:focus:border-blue-500 rounded-xl text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                    />
                </div>
            </form>

            {/* Right section */}
            <div className="flex items-center gap-2 ml-auto">
                {/* Notifications */}
                <Link
                    to="/notifications"
                    className="relative p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                    <Bell size={18} />
                    {notifCount > 0 && (
                        <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                            {notifCount > 9 ? '9+' : notifCount}
                        </span>
                    )}
                </Link>

                {/* User dropdown */}
                {user ? (
                    <div className="relative" ref={dropdownRef}>
                        <button
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                                {user.name?.charAt(0).toUpperCase()}
                            </div>
                            <span className="hidden sm:block text-sm font-medium text-slate-700 dark:text-slate-200 max-w-[120px] truncate">
                                {user.name}
                            </span>
                            <ChevronDown size={14} className="text-slate-400" />
                        </button>

                        {dropdownOpen && (
                            <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-dark-card rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 z-50">
                                <Link
                                    to="/profile"
                                    onClick={() => setDropdownOpen(false)}
                                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                                >
                                    <UserIcon size={15} />
                                    My Profile
                                </Link>
                                <Link
                                    to="/notifications"
                                    onClick={() => setDropdownOpen(false)}
                                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                                >
                                    <Bell size={15} />
                                    Notifications
                                    {notifCount > 0 && <span className="ml-auto bg-red-500 text-white text-[10px] rounded-full px-1.5 py-0.5">{notifCount}</span>}
                                </Link>
                                <div className="my-1 border-t border-slate-100 dark:border-slate-700" />
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                >
                                    <LogOut size={15} />
                                    Log Out
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <Link
                        to="/login"
                        className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors"
                    >
                        Sign In
                    </Link>
                )}
            </div>
        </header>
    );
};

export default TopBar;
