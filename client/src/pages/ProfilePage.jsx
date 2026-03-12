import { useState, useEffect, useContext } from 'react';
import { motion } from 'framer-motion';
import { User, ChevronLeft, Shield, Star, Package, Camera, Edit3, Save, X, PauseCircle, PlayCircle } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { ResourceContext } from '../contexts/ResourceContext';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import StarRating from '../components/ui/StarRating';
import ResourceCard from '../components/ResourceCard';
import EmptyState from '../components/ui/EmptyState';
import api from '../services/api';

const ProfilePage = () => {
    const { user } = useContext(AuthContext);
    const { myResources, fetchMyResources, loading: resourceLoading } = useContext(ResourceContext);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState({ name: '', phone: '', location: '', password: '' });
    const [message, setMessage] = useState({ type: '', text: '' });
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('resources');
    const [pausingId, setPausingId] = useState(null);
    const [localResources, setLocalResources] = useState([]);

    // Sync local resources from context
    useEffect(() => {
        setLocalResources(myResources);
    }, [myResources]);

    const handleTogglePause = async (resourceId) => {
        setPausingId(resourceId);
        try {
            const { data } = await api.patch(`/resources/${resourceId}/pause`);
            // Optimistic update
            setLocalResources(prev => prev.map(r =>
                r._id === resourceId ? { ...r, isPaused: data.isPaused } : r
            ));
        } catch (err) {
            console.error('Failed to toggle pause:', err);
        }
        setPausingId(null);
    };

    useEffect(() => {
        api.get('/users/profile')
            .then(({ data }) => {
                setProfile(data);
                setFormData({ name: data.name, phone: data.phone || '', location: data.location || '', password: '' });
            })
            .catch(console.error)
            .finally(() => setLoading(false));
        fetchMyResources();
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ type: '', text: '' });
        try {
            const payload = { ...formData };
            if (!payload.password) delete payload.password;
            const { data } = await api.put('/users/profile', payload);
            setProfile(data);
            setEditing(false);
            setMessage({ type: 'success', text: 'Profile updated successfully!' });
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed' });
        }
        setSaving(false);
    };

    const trustLevel = (pts) => {
        if (pts >= 150) return { label: 'Excellent', color: 'from-emerald-400 to-teal-500' };
        if (pts >= 100) return { label: 'Good', color: 'from-blue-400 to-indigo-500' };
        if (pts >= 50) return { label: 'Fair', color: 'from-amber-400 to-orange-500' };
        return { label: 'New', color: 'from-slate-400 to-slate-500' };
    };

    if (loading) return <LoadingSpinner fullscreen />;

    const trust = trustLevel(profile?.trustPoints ?? 100);

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-8">My Profile</h1>

            {message.text && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`mb-6 p-4 rounded-xl text-sm ${message.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800'}`}
                >
                    {message.text}
                </motion.div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Avatar + Identity */}
                <div className="lg:col-span-1 space-y-5">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white dark:bg-dark-card rounded-2xl border border-slate-200 dark:border-slate-700 p-6 flex flex-col items-center text-center shadow-card"
                    >
                        <div className="relative mb-4">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-black">
                                {profile?.name?.charAt(0)?.toUpperCase()}
                            </div>
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{profile?.name}</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-1">{profile?.email}</p>
                        {profile?.location && <p className="text-slate-400 dark:text-slate-500 text-xs">{profile.location}</p>}
                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 w-full">
                            <StarRating rating={profile?.rating || 0} size={14} showValue />
                        </div>
                        <div className="text-xs text-slate-400 mt-2">
                            Member since {new Date(profile?.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </div>
                    </motion.div>

                    {/* Trust Points Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className={`rounded-2xl p-6 bg-gradient-to-br ${trust.color} shadow-lg`}
                    >
                        <div className="flex items-center gap-2 mb-3">
                            <Shield size={20} className="text-white" />
                            <span className="text-white font-semibold text-sm">Trust Score</span>
                        </div>
                        <div className="text-5xl font-black text-white mb-1">{profile?.trustPoints ?? 100}</div>
                        <div className="text-white/70 text-sm font-medium">{trust.label} Trust Level</div>
                        <div className="mt-4 pt-4 border-t border-white/20">
                            <p className="text-white/60 text-xs leading-relaxed">Return items on time and in good condition to increase your Trust Score.</p>
                        </div>
                    </motion.div>
                </div>

                {/* Edit Form */}
                <div className="lg:col-span-2">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white dark:bg-dark-card rounded-2xl border border-slate-200 dark:border-slate-700 shadow-card overflow-hidden"
                    >
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <User size={16} className="text-blue-500" /> Personal Information
                            </h3>
                            <button
                                onClick={() => { setEditing(!editing); setMessage({ type: '', text: '' }); }}
                                className="flex items-center gap-1.5 text-sm text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300"
                            >
                                {editing ? <><X size={14} /> Cancel</> : <><Edit3 size={14} /> Edit</>}
                            </button>
                        </div>

                        <div className="p-6">
                            {editing ? (
                                <form onSubmit={handleSave} className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {[
                                            { label: 'Full Name', name: 'name', required: true },
                                            { label: 'Phone', name: 'phone' },
                                            { label: 'Location', name: 'location' },
                                        ].map(f => (
                                            <div key={f.name} className={f.name === 'location' ? 'sm:col-span-2' : ''}>
                                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{f.label}</label>
                                                <input
                                                    type="text"
                                                    name={f.name}
                                                    value={formData[f.name]}
                                                    onChange={e => setFormData({ ...formData, [f.name]: e.target.value })}
                                                    required={f.required}
                                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                                />
                                            </div>
                                        ))}
                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">New Password <span className="text-slate-400 font-normal">(leave blank to keep current)</span></label>
                                            <input
                                                type="password"
                                                value={formData.password}
                                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                                placeholder="••••••••"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-end pt-2">
                                        <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2.5 gradient-bg text-white text-sm font-semibold rounded-xl hover:opacity-90 disabled:opacity-60 transition-all">
                                            {saving ? <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save size={15} /> Save Changes</>}
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    {[
                                        { label: 'Full Name', value: profile?.name },
                                        { label: 'Email', value: profile?.email },
                                        { label: 'Phone', value: profile?.phone || 'Not provided' },
                                        { label: 'Location', value: profile?.location || 'Not provided' },
                                    ].map(f => (
                                        <div key={f.label}>
                                            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">{f.label}</p>
                                            <p className="text-slate-800 dark:text-slate-200 font-medium text-sm">{f.value}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* My Resources section */}
            <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-5">My Shared Resources <span className="text-slate-400 font-normal text-base">({localResources.length})</span></h2>
                {resourceLoading ? <LoadingSpinner /> : (
                    localResources.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                            {localResources.map(r => (
                                <div key={r._id} className="relative flex flex-col group">
                                    <ResourceCard resource={r} />
                                    {/* Pause / Resume toggle button (owner-only view) */}
                                    <button
                                        onClick={() => handleTogglePause(r._id)}
                                        disabled={pausingId === r._id}
                                        className={`mt-2 flex items-center justify-center gap-2 w-full py-2 rounded-xl text-xs font-semibold border transition-all disabled:opacity-50 ${r.isPaused
                                                ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40'
                                                : 'bg-amber-50 dark:bg-amber-900/20 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40'
                                            }`}
                                    >
                                        {pausingId === r._id ? (
                                            <div className="h-3.5 w-3.5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                                        ) : r.isPaused ? (
                                            <><PlayCircle size={13} /> Resume Sharing</>
                                        ) : (
                                            <><PauseCircle size={13} /> Pause Sharing</>
                                        )}
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState icon={Package} title="No shared resources" description="Share your first resource with the community!" />
                    )
                )}
            </div>
        </div>
    );
};

export default ProfilePage;
