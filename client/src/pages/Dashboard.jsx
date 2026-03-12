import { useState, useEffect, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Package, Clock, CheckCircle, XCircle, Plus, Search,
    Shield, Star, ArrowRight, Calendar, AlertCircle, Undo2, UserCheck
} from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { ResourceContext } from '../contexts/ResourceContext';
import { BorrowContext } from '../contexts/BorrowContext';
import ResourceCard from '../components/ResourceCard';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import ReturnModal from '../components/ReturnModal';
import LenderReviewModal from '../components/LenderReviewModal';
import api from '../services/api';

const StatCard = ({ icon: Icon, label, value, gradient, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.4 }}
        className="bg-white dark:bg-dark-card rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-card flex items-center gap-4"
    >
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center flex-shrink-0`}>
            <Icon size={22} className="text-white" />
        </div>
        <div>
            <p className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">{label}</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{value}</p>
        </div>
    </motion.div>
);

const statusIcons = {
    pending: <Clock size={14} className="text-amber-500" />,
    approved: <CheckCircle size={14} className="text-emerald-500" />,
    rejected: <XCircle size={14} className="text-red-500" />,
    returned: <Package size={14} className="text-blue-500" />,
};

const conditionColors = {
    excellent: 'text-emerald-600 dark:text-emerald-400',
    good: 'text-blue-600 dark:text-blue-400',
    damaged: 'text-red-500',
};

const Dashboard = () => {
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const initialTab = searchParams.get('tab') === 'requests' ? 'requests' : 'home';

    const [activeTab, setActiveTab] = useState(initialTab);
    const { user } = useContext(AuthContext);
    const { resources, myResources, loading: resourceLoading, fetchResources, fetchMyResources } = useContext(ResourceContext);
    const { requests, loading: borrowLoading, fetchMyRequests, updateRequestStatus } = useContext(BorrowContext);
    const [profile, setProfile] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    // Modal state
    const [returnModalReq, setReturnModalReq] = useState(null);
    const [lenderReviewReq, setLenderReviewReq] = useState(null);

    useEffect(() => {
        fetchResources();
        if (user) {
            fetchMyResources();
            fetchMyRequests();
            api.get('/users/profile').then(({ data }) => setProfile(data)).catch(() => { });
        }
    }, [user]);

    const handleStatusUpdate = async (id, status) => {
        setUpdatingId(id);
        await updateRequestStatus(id, status);
        setUpdatingId(null);
    };

    // After borrower returns
    const handleReturned = (updatedReq) => {
        fetchMyRequests();
        fetchResources();
    };

    // After lender reviews
    const handleLenderReviewed = (updatedReq) => {
        fetchMyRequests();
    };

    const tabs = [
        { id: 'home', label: 'Overview' },
        { id: 'requests', label: 'Manage Requests' },
        { id: 'my-resources', label: 'My Resources' },
    ];

    const pendingIncoming = requests.asOwner?.filter(r => r.status === 'pending') || [];
    const approvedBorrows = requests.asBorrower?.filter(r => r.status === 'approved') || [];
    const awaitingLenderReview = requests.asOwner?.filter(r => r.status === 'returned' && !r.lenderReviewedAt) || [];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            {/* Hero Banner */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative rounded-3xl overflow-hidden mb-8 animated-gradient p-8 md:p-10 shadow-xl"
            >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_50%)]" />
                <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
                <div className="relative z-10">
                    <p className="text-white/70 text-sm font-medium mb-1">Good day,</p>
                    <h1 className="text-3xl md:text-4xl font-black text-white mb-3 leading-tight">
                        {user?.name || 'Welcome back!'} 👋
                    </h1>
                    <p className="text-white/70 text-sm md:text-base max-w-lg mb-6">
                        Share & discover resources with your community. Every borrow builds trust.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <Link to="/add-resource" className="flex items-center gap-2 px-5 py-2.5 bg-white text-blue-700 font-semibold rounded-xl text-sm hover:bg-blue-50 transition-all shadow-sm">
                            <Plus size={16} /> Upload Resource
                        </Link>
                        <Link to="/browse" className="flex items-center gap-2 px-5 py-2.5 bg-white/15 text-white font-semibold rounded-xl text-sm border border-white/30 hover:bg-white/25 transition-all backdrop-blur-sm">
                            <Search size={16} /> Explore Community
                        </Link>
                    </div>
                </div>
            </motion.div>

            {/* Stats */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
                <StatCard icon={Package} label="My Resources" value={myResources.length} gradient="from-blue-500 to-blue-700" delay={0.05} />
                <StatCard icon={Clock} label="Pending Requests" value={pendingIncoming.length} gradient="from-amber-400 to-orange-600" delay={0.1} />
                <StatCard icon={Shield} label="Trust Score" value={profile?.trustPoints ?? 100} gradient="from-purple-500 to-indigo-700" delay={0.15} />
                <StatCard icon={Star} label="Avg Rating" value={profile?.rating ? profile.rating.toFixed(1) : 'New'} gradient="from-pink-500 to-red-600" delay={0.2} />
            </div>

            {/* Action banners for urgent things */}
            {approvedBorrows.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-5 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex flex-wrap items-center gap-3">
                    <CheckCircle size={18} className="text-emerald-600 flex-shrink-0" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-400 flex-1">
                        <span className="font-bold">{approvedBorrows.length} item{approvedBorrows.length > 1 ? 's' : ''}</span> you're currently borrowing — remember to return on time!
                    </p>
                    <button onClick={() => setActiveTab('requests')} className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
                        View →
                    </button>
                </motion.div>
            )}
            {awaitingLenderReview.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-5 p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-2xl flex flex-wrap items-center gap-3">
                    <UserCheck size={18} className="text-purple-600 flex-shrink-0" />
                    <p className="text-sm text-purple-700 dark:text-purple-400 flex-1">
                        <span className="font-bold">{awaitingLenderReview.length} return{awaitingLenderReview.length > 1 ? 's' : ''}</span> awaiting your rating — help the community by reviewing your borrower!
                    </p>
                    <button onClick={() => setActiveTab('requests')} className="text-sm font-semibold text-purple-700 dark:text-purple-400 hover:underline">
                        Rate Now →
                    </button>
                </motion.div>
            )}

            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6 w-fit">
                {tabs.map(t => (
                    <button
                        key={t.id}
                        onClick={() => setActiveTab(t.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === t.id
                            ? 'bg-white dark:bg-dark-card text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* ── Tab Content: Home ─────────────────────────────────────── */}
            {activeTab === 'home' && (
                <div className="space-y-8">
                    <div>
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Community Resources</h2>
                            <Link to="/browse" className="flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 font-medium hover:underline">
                                View all <ArrowRight size={14} />
                            </Link>
                        </div>
                        {resourceLoading ? (
                            <LoadingSpinner fullscreen />
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                                {resources.slice(0, 4).map(r => (
                                    <ResourceCard key={r._id} resource={r} />
                                ))}
                            </div>
                        )}
                        {!resourceLoading && resources.length === 0 && (
                            <EmptyState icon={Package} title="No resources yet" description="Be the first to share something with your community!" />
                        )}
                    </div>

                    {pendingIncoming.length > 0 && (
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-5">⏳ Pending Incoming Requests</h2>
                            <div className="space-y-3">
                                {pendingIncoming.slice(0, 3).map(req => (
                                    <motion.div key={req._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                        className="bg-white dark:bg-dark-card rounded-xl border border-amber-200 dark:border-amber-800/50 p-4 flex items-center gap-4"
                                    >
                                        <AlertCircle size={18} className="text-amber-500 flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-slate-900 dark:text-white text-sm truncate">
                                                <span className="font-bold">{req.borrowerId?.name}</span> wants to borrow <span className="font-bold">{req.resourceId?.title}</span>
                                            </p>
                                            <p className="text-xs text-slate-400 mt-0.5">
                                                {new Date(req.startDate).toLocaleDateString()} → {new Date(req.endDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="flex gap-2 flex-shrink-0">
                                            <button onClick={() => handleStatusUpdate(req._id, 'approved')} disabled={updatingId === req._id} className="px-3 py-1.5 bg-emerald-600 text-white text-xs rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors">Approve</button>
                                            <button onClick={() => handleStatusUpdate(req._id, 'rejected')} disabled={updatingId === req._id} className="px-3 py-1.5 bg-red-500 text-white text-xs rounded-lg font-medium hover:bg-red-600 disabled:opacity-50 transition-colors">Reject</button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ── Tab Content: Requests ─────────────────────────────────── */}
            {activeTab === 'requests' && (
                <div className="space-y-10">
                    {/* Incoming requests (asOwner) */}
                    <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                            Incoming Requests <span className="text-slate-400 font-normal text-base">(your resources)</span>
                        </h2>
                        {borrowLoading ? <LoadingSpinner /> : (
                            <div className="space-y-3">
                                {(requests.asOwner || []).map(req => (
                                    <div key={req._id} className="bg-white dark:bg-dark-card rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex flex-wrap items-center gap-4">
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            {statusIcons[req.status]}
                                            <Badge label={req.status} type="status" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{req.resourceId?.title}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                By: {req.borrowerId?.name} &bull; {new Date(req.startDate).toLocaleDateString()} – {new Date(req.endDate).toLocaleDateString()}
                                            </p>
                                            {req.status === 'returned' && req.returnCondition && (
                                                <p className="text-xs mt-0.5">
                                                    Returned in <span className={`font-semibold capitalize ${conditionColors[req.returnCondition]}`}>{req.returnCondition}</span> condition
                                                    {req.borrowerRating && <span className="text-slate-400 ml-1">• Borrower rated you {req.borrowerRating}/5 ⭐</span>}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex gap-2 flex-shrink-0">
                                            {req.status === 'pending' && (
                                                <>
                                                    <button onClick={() => handleStatusUpdate(req._id, 'approved')} disabled={updatingId === req._id} className="px-3 py-1.5 bg-emerald-600 text-white text-xs rounded-lg font-semibold hover:bg-emerald-700 disabled:opacity-50 transition-colors">Approve</button>
                                                    <button onClick={() => handleStatusUpdate(req._id, 'rejected')} disabled={updatingId === req._id} className="px-3 py-1.5 bg-red-500 text-white text-xs rounded-lg font-semibold hover:bg-red-600 disabled:opacity-50 transition-colors">Reject</button>
                                                </>
                                            )}
                                            {req.status === 'returned' && !req.lenderReviewedAt && (
                                                <button onClick={() => setLenderReviewReq(req)} className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 text-white text-xs rounded-lg font-semibold hover:bg-purple-700 transition-colors">
                                                    <UserCheck size={13} /> Rate Borrower
                                                </button>
                                            )}
                                            {req.status === 'returned' && req.lenderReviewedAt && (
                                                <span className="text-xs font-medium text-slate-400 flex items-center gap-1"><CheckCircle size={12} /> Reviewed</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {(requests.asOwner || []).length === 0 && (
                                    <EmptyState icon={Calendar} title="No incoming requests" description="When someone requests your items, they'll appear here." />
                                )}
                            </div>
                        )}
                    </div>

                    {/* My borrow requests (asBorrower) */}
                    <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                            My Borrow Requests <span className="text-slate-400 font-normal text-base">(items you requested)</span>
                        </h2>
                        {borrowLoading ? <LoadingSpinner /> : (
                            <div className="space-y-3">
                                {(requests.asBorrower || []).map(req => (
                                    <div key={req._id} className="bg-white dark:bg-dark-card rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex flex-wrap items-center gap-4">
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            {statusIcons[req.status]}
                                            <Badge label={req.status} type="status" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{req.resourceId?.title}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                Owner: {req.ownerId?.name} &bull; {new Date(req.startDate).toLocaleDateString()} – {new Date(req.endDate).toLocaleDateString()}
                                            </p>
                                            {req.status === 'returned' && req.lenderRating && (
                                                <p className="text-xs mt-0.5 text-purple-600 dark:text-purple-400">
                                                    Owner rated you {req.lenderRating}/5 ⭐
                                                    {req.lenderFeedback && <span className="text-slate-400"> — "{req.lenderFeedback}"</span>}
                                                </p>
                                            )}
                                        </div>
                                        {req.status === 'approved' && (
                                            <button
                                                onClick={() => setReturnModalReq(req)}
                                                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg font-semibold hover:bg-blue-700 transition-colors flex-shrink-0"
                                            >
                                                <Undo2 size={13} /> Return Resource
                                            </button>
                                        )}
                                    </div>
                                ))}
                                {(requests.asBorrower || []).length === 0 && (
                                    <EmptyState icon={Search} title="No borrow requests yet" description="Head to Browse Resources to find something to borrow!" />
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── Tab Content: My Resources ─────────────────────────────── */}
            {activeTab === 'my-resources' && (
                <div>
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">My Shared Resources</h2>
                        <Link to="/add-resource" className="flex items-center gap-2 px-4 py-2 gradient-bg text-white text-sm font-medium rounded-xl hover:opacity-90 transition-opacity">
                            <Plus size={16} /> Add Resource
                        </Link>
                    </div>
                    {resourceLoading ? <LoadingSpinner fullscreen /> : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                            {myResources.map(r => (
                                <ResourceCard key={r._id} resource={r} />
                            ))}
                        </div>
                    )}
                    {!resourceLoading && myResources.length === 0 && (
                        <EmptyState
                            icon={Package}
                            title="You haven't shared anything yet"
                            description="Share your first resource with the community!"
                            action={
                                <Link to="/add-resource" className="px-5 py-2.5 gradient-bg text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity inline-block">
                                    Share Something
                                </Link>
                            }
                        />
                    )}
                </div>
            )}

            {/* ── Modals ───────────────────────────────────────────────────── */}
            {returnModalReq && (
                <ReturnModal
                    borrowRequest={returnModalReq}
                    onClose={() => setReturnModalReq(null)}
                    onReturned={(data) => { handleReturned(data); setReturnModalReq(null); }}
                />
            )}
            {lenderReviewReq && (
                <LenderReviewModal
                    borrowRequest={lenderReviewReq}
                    onClose={() => setLenderReviewReq(null)}
                    onReviewed={(data) => { handleLenderReviewed(data); setLenderReviewReq(null); }}
                />
            )}
        </div>
    );
};

export default Dashboard;
