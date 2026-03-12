import { useState, useEffect, useContext } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCheck, Package, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import api from '../services/api';

const typeConfig = {
    borrowRequest: { icon: Package, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
    requestApproved: { icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
    itemReturned: { icon: Package, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
    reviewRequested: { icon: Bell, color: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-900/30' },
    default: { icon: Bell, color: 'text-slate-500', bg: 'bg-slate-100 dark:bg-slate-800' },
};

const NotificationsPage = () => {
    const { user } = useContext(AuthContext);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [marking, setMarking] = useState(null);

    useEffect(() => {
        api.get('/notifications')
            .then(({ data }) => setNotifications(data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const handleMarkRead = async (id) => {
        setMarking(id);
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
        } catch (e) { }
        setMarking(null);
    };

    const handleMarkAllRead = async () => {
        const unread = notifications.filter(n => !n.read);
        for (const n of unread) {
            try { await api.put(`/notifications/${n._id}/read`); } catch (e) { }
        }
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1">Notifications</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">
                        {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
                    </p>
                </div>
                {unreadCount > 0 && (
                    <button
                        onClick={handleMarkAllRead}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                    >
                        <CheckCheck size={15} /> Mark all read
                    </button>
                )}
            </div>

            {loading && <LoadingSpinner fullscreen />}

            {!loading && notifications.length === 0 && (
                <EmptyState
                    icon={Bell}
                    title="No notifications yet"
                    description="You'll be notified when someone requests your resources or your requests change status."
                />
            )}

            {!loading && notifications.length > 0 && (
                <div className="space-y-3">
                    {notifications.map((n, i) => {
                        const config = typeConfig[n.type] || typeConfig.default;
                        const Icon = config.icon;
                        const date = new Date(n.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

                        return (
                            <motion.div
                                key={n._id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.04 }}
                                className={`relative flex gap-4 p-4 rounded-xl border transition-all ${n.read
                                    ? 'bg-white dark:bg-dark-card border-slate-200 dark:border-slate-700'
                                    : 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800/50'
                                    }`}
                            >
                                {!n.read && (
                                    <div className="absolute top-4 right-4 w-2 h-2 bg-blue-500 rounded-full" />
                                )}
                                <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                                    <Icon size={18} className={config.color} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{n.message}</p>
                                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{date}</p>
                                </div>
                                {!n.read && (
                                    <button
                                        onClick={() => handleMarkRead(n._id)}
                                        disabled={marking === n._id}
                                        className="flex-shrink-0 mt-1 text-xs text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50 font-medium"
                                    >
                                        Mark read
                                    </button>
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default NotificationsPage;
