import { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, Map, Grid, X, SlidersHorizontal, Package,
    LogIn, UserPlus, Lock, Star, CheckCircle
} from 'lucide-react';
import { ResourceContext } from '../contexts/ResourceContext';
import { BorrowContext } from '../contexts/BorrowContext';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import ResourceCard from '../components/ResourceCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import MapView from '../components/MapView';

const CATEGORIES = ['All', 'Tools', 'Electronics', 'Books', 'Sports', 'Clothing', 'Furniture', 'Kitchen', 'Other'];
const CONDITIONS = ['Any', 'new', 'like-new', 'good', 'fair', 'poor'];
const AVAILABILITY = ['All', 'Available Only'];

// Guest preview limit
const GUEST_LIMIT = 6;

// Sign-in prompt wall shown to guests when they hit the limit
const GuestWall = () => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="col-span-full mt-4"
    >
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Lock size={28} className="text-white" />
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Sign in to see all resources</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 max-w-sm mx-auto">
                You're viewing a limited preview. Create a free account to browse all resources, request borrows, and join the community.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link to="/register" className="flex items-center justify-center gap-2 px-6 py-2.5 gradient-bg text-white font-semibold rounded-xl text-sm hover:opacity-90 transition-all shadow-sm">
                    <UserPlus size={16} /> Create Free Account
                </Link>
                <Link to="/login" className="flex items-center justify-center gap-2 px-6 py-2.5 bg-white dark:bg-dark-card text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-sm border border-slate-200 dark:border-slate-700 hover:border-blue-400 transition-all">
                    <LogIn size={16} /> Sign In
                </Link>
            </div>
        </div>
    </motion.div>
);

const BrowseResources = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const urlSearch = searchParams.get('search') || '';

    const [searchTerm, setSearchTerm] = useState(urlSearch);
    const [activeCategory, setActiveCategory] = useState('All');
    const [activeCondition, setActiveCondition] = useState('Any');
    const [availabilityFilter, setAvailabilityFilter] = useState('All');
    const [minRating, setMinRating] = useState(0);
    const [showMap, setShowMap] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [selectedResource, setSelectedResource] = useState(null);
    const [dateRange, setDateRange] = useState([new Date(), new Date(Date.now() + 86400000)]);
    const [isRequesting, setIsRequesting] = useState(false);
    const [requestError, setRequestError] = useState('');
    const [requestSuccess, setRequestSuccess] = useState(false);

    const { resources, loading, error, fetchResources } = useContext(ResourceContext);
    const { createBorrowRequest } = useContext(BorrowContext);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const params = {};
        if (activeCategory !== 'All') params.category = activeCategory;
        fetchResources(params);
    }, [activeCategory]);

    useEffect(() => {
        if (urlSearch) setSearchTerm(urlSearch);
    }, [urlSearch]);

    const handleRequestClick = (resource) => {
        if (!user) { navigate('/login'); return; }
        setSelectedResource(resource);
        setRequestError('');
        setRequestSuccess(false);
        setDateRange([new Date(), new Date(Date.now() + 86400000)]);
    };

    const handleConfirmRequest = async () => {
        setIsRequesting(true);
        setRequestError('');
        const [startDate, endDate] = dateRange;
        const result = await createBorrowRequest({ resourceId: selectedResource._id, startDate, endDate });
        setIsRequesting(false);
        if (result.success) {
            setRequestSuccess(true);
            setTimeout(() => setSelectedResource(null), 2200);
        } else {
            setRequestError(result.message);
        }
    };

    // ── Client-side filtering ─────────────────────────────────────────────────
    const filtered = resources.filter(r => {
        const matchSearch = !searchTerm ||
            r.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.category?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchCondition = activeCondition === 'Any' || r.condition === activeCondition;
        const matchAvailability = availabilityFilter === 'All' || (r.isAvailable && !r.isPaused);
        const matchRating = minRating === 0 || (r.rating || 0) >= minRating;
        return matchSearch && matchCondition && matchAvailability && matchRating;
    });

    // For guests: limit visible resources to GUEST_LIMIT
    const visibleResources = user ? filtered : filtered.slice(0, GUEST_LIMIT);
    const showGuestWall = !user && filtered.length > GUEST_LIMIT;

    const activeFilterCount = [
        activeCategory !== 'All',
        activeCondition !== 'Any',
        availabilityFilter !== 'All',
        minRating > 0
    ].filter(Boolean).length;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1">Browse Resources</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                    {user ? 'Discover items shared by your community.' : `Showing a preview of ${GUEST_LIMIT} resources. Sign in to see all.`}
                </p>
            </div>

            {/* Search + Controls */}
            <div className="flex flex-wrap gap-3 mb-6">
                <div className="relative flex-1 min-w-[200px]">
                    <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Search resources..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-dark-card border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                    />
                </div>
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${showFilters ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-dark-card text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'}`}
                >
                    <SlidersHorizontal size={15} /> Filters
                    {activeFilterCount > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                            {activeFilterCount}
                        </span>
                    )}
                </button>
                {user && (
                    <button
                        onClick={() => setShowMap(!showMap)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${showMap ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white dark:bg-dark-card text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'}`}
                    >
                        {showMap ? <Grid size={15} /> : <Map size={15} />}
                        {showMap ? 'Grid View' : 'Map View'}
                    </button>
                )}
            </div>

            {/* Filter panel */}
            <AnimatePresence>
                {showFilters && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mb-6"
                    >
                        <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-slate-700 rounded-2xl p-5 space-y-5">
                            {/* Category */}
                            <div>
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Category</p>
                                <div className="flex flex-wrap gap-2">
                                    {CATEGORIES.map(cat => (
                                        <button key={cat} onClick={() => setActiveCategory(cat)}
                                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${activeCategory === cat ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'}`}
                                        >{cat}</button>
                                    ))}
                                </div>
                            </div>

                            {/* Condition */}
                            <div>
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Condition</p>
                                <div className="flex flex-wrap gap-2">
                                    {CONDITIONS.map(c => (
                                        <button key={c} onClick={() => setActiveCondition(c)}
                                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize border transition-all ${activeCondition === c ? 'bg-purple-600 text-white border-purple-600 shadow-sm' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-purple-400'}`}
                                        >{c}</button>
                                    ))}
                                </div>
                            </div>

                            {/* Availability */}
                            <div>
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Availability</p>
                                <div className="flex flex-wrap gap-2">
                                    {AVAILABILITY.map(a => (
                                        <button key={a} onClick={() => setAvailabilityFilter(a)}
                                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${availabilityFilter === a ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'}`}
                                        >{a}</button>
                                    ))}
                                </div>
                            </div>

                            {/* Min rating */}
                            <div>
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                                    Minimum Rating {minRating > 0 && <span className="text-amber-500 font-bold">({minRating}+ ⭐)</span>}
                                </p>
                                <div className="flex items-center gap-2">
                                    {[0, 3, 3.5, 4, 4.5].map((v, i) => (
                                        <button key={v} onClick={() => setMinRating(v)}
                                            className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${minRating === v ? 'bg-amber-500 text-white border-amber-500' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'}`}
                                        >
                                            {v === 0 ? 'Any' : <>{v}+ <Star size={10} className="fill-current" /></>}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Reset */}
                            {activeFilterCount > 0 && (
                                <button
                                    onClick={() => { setActiveCategory('All'); setActiveCondition('Any'); setAvailabilityFilter('All'); setMinRating(0); }}
                                    className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-600 font-medium"
                                >
                                    <X size={12} /> Clear all filters
                                </button>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Results summary */}
            {!loading && (
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                    {user ? (
                        <>{filtered.length} resource{filtered.length !== 1 ? 's' : ''} found{activeCategory !== 'All' && ` in ${activeCategory}`}</>
                    ) : (
                        <>Showing {Math.min(GUEST_LIMIT, filtered.length)} of {filtered.length} resources — <Link to="/login" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">sign in</Link> to see all</>
                    )}
                </p>
            )}

            {/* Map View */}
            {showMap && user ? (
                <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-card" style={{ height: 480 }}>
                    <MapView resources={visibleResources} />
                </div>
            ) : (
                <>
                    {loading && <LoadingSpinner fullscreen />}
                    {error && <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">{error}</div>}
                    {!loading && !error && filtered.length === 0 && (
                        <EmptyState icon={Package} title="No resources found" description="Try adjusting your filters or search term." />
                    )}
                    {!loading && !error && filtered.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                            {visibleResources.map(r => (
                                <ResourceCard key={r._id} resource={r} onRequestClick={handleRequestClick} />
                            ))}
                            {showGuestWall && <GuestWall />}
                        </div>
                    )}
                </>
            )}

            {/* Borrow Request Modal */}
            <AnimatePresence>
                {selectedResource && (
                    <>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 z-50" onClick={() => setSelectedResource(null)} />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 bg-white dark:bg-dark-card rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
                        >
                            <div className="px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-700 flex items-start justify-between">
                                <div>
                                    <h3 className="font-bold text-slate-900 dark:text-white text-lg">Request to Borrow</h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{selectedResource.title}</p>
                                </div>
                                <button onClick={() => setSelectedResource(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                            </div>
                            <div className="p-6">
                                {requestSuccess ? (
                                    <div className="text-center py-6">
                                        <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <CheckCircle size={28} className="text-emerald-600" />
                                        </div>
                                        <h4 className="font-bold text-slate-900 dark:text-white text-lg mb-2">Request Sent!</h4>
                                        <p className="text-slate-500 dark:text-slate-400 text-sm">The owner will review your request shortly.</p>
                                    </div>
                                ) : (
                                    <>
                                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">Select the dates you'd like to borrow this item.</p>
                                        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 mb-4">
                                            <Calendar selectRange onChange={setDateRange} value={dateRange} minDate={new Date()} />
                                        </div>
                                        {requestError && (
                                            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">{requestError}</div>
                                        )}
                                        <button onClick={handleConfirmRequest} disabled={isRequesting} className="w-full py-3 gradient-bg text-white font-semibold rounded-xl hover:opacity-90 disabled:opacity-60 transition-all">
                                            {isRequesting ? 'Sending...' : 'Confirm Request'}
                                        </button>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default BrowseResources;
