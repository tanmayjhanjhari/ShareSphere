import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Package, Star, Calendar as CalendarIcon, X, MapPin, Tag, CheckCircle } from 'lucide-react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import api from '../services/api';
import { AuthContext } from '../contexts/AuthContext';
import { BorrowContext } from '../contexts/BorrowContext';
import StarRating from '../components/ui/StarRating';
import Badge from '../components/ui/Badge';
import ReviewCard from '../components/ReviewCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';

const ResourceDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const { createBorrowRequest } = useContext(BorrowContext);

    const [resource, setResource] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [dateRange, setDateRange] = useState([new Date(), new Date(Date.now() + 86400000)]);
    const [isRequesting, setIsRequesting] = useState(false);
    const [requestError, setRequestError] = useState('');
    const [requestSuccess, setRequestSuccess] = useState(false);

    // Review form
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '', onTime: true, undamaged: true });
    const [submittingReview, setSubmittingReview] = useState(false);
    const [reviewError, setReviewError] = useState('');

    useEffect(() => {
        Promise.all([
            api.get(`/resources/${id}`),
            api.get(`/reviews/resource/${id}`).catch(() => ({ data: [] }))
        ]).then(([resData, revData]) => {
            setResource(resData.data);
            setReviews(revData.data || []);
        }).catch(err => {
            setError(err.response?.data?.message || 'Resource not found');
        }).finally(() => setLoading(false));
    }, [id]);

    const handleRequest = async () => {
        if (!user) { navigate('/login'); return; }
        setIsRequesting(true);
        setRequestError('');
        const [startDate, endDate] = dateRange;
        const result = await createBorrowRequest({ resourceId: resource._id, startDate, endDate });
        setIsRequesting(false);
        if (result.success) setRequestSuccess(true);
        else setRequestError(result.message);
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        setSubmittingReview(true);
        setReviewError('');
        try {
            const { data } = await api.post('/reviews', { resourceId: id, ...reviewForm });
            setReviews(prev => [data, ...prev]);
            setReviewForm({ rating: 5, comment: '', onTime: true, undamaged: true });
        } catch (err) {
            setReviewError(err.response?.data?.message || 'Failed to submit review');
        }
        setSubmittingReview(false);
    };

    if (loading) return <LoadingSpinner fullscreen />;
    if (error) return (
        <div className="max-w-4xl mx-auto px-4 py-10 text-center">
            <p className="text-red-500 text-lg">{error}</p>
            <button onClick={() => navigate(-1)} className="mt-4 text-blue-600 hover:underline text-sm">← Go back</button>
        </div>
    );

    const tabs = ['overview', 'reviews'];

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
            <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm mb-6">
                <ArrowLeft size={16} /> Back to Browse
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Hero image */}
                    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 h-72 md:h-96">
                        {resource.images && resource.images.length > 0 ? (
                            <img src={resource.images[0]} alt={resource.title} className="w-full h-full object-cover" />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Package size={72} className="text-slate-300 dark:text-slate-600" />
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                        <div className="absolute bottom-5 left-5 right-5">
                            <div className="flex flex-wrap gap-2 mb-2">
                                {resource.category && <Badge label={resource.category} />}
                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${resource.isAvailable ? 'bg-emerald-500 text-white' : 'bg-slate-600 text-white'}`}>
                                    {resource.isAvailable ? 'Available' : 'Currently Borrowed'}
                                </span>
                            </div>
                            <h1 className="text-2xl md:text-3xl font-black text-white drop-shadow">{resource.title}</h1>
                        </div>
                    </div>

                    {/* Meta row */}
                    <div className="flex flex-wrap items-center gap-4">
                        <StarRating rating={resource.rating || 0} size={16} showValue />
                        {resource.condition && (
                            <span className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 capitalize">
                                <Tag size={14} /> {resource.condition} condition
                            </span>
                        )}
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
                        {tabs.map(t => (
                            <button key={t} onClick={() => setActiveTab(t)} className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${activeTab === t ? 'bg-white dark:bg-dark-card text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                                {t} {t === 'reviews' && `(${reviews.length})`}
                            </button>
                        ))}
                    </div>

                    {/* Tab content */}
                    {activeTab === 'overview' && (
                        <div className="bg-white dark:bg-dark-card rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-card">
                            <h2 className="font-bold text-slate-900 dark:text-white text-lg mb-3">Description</h2>
                            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{resource.description || 'No description provided.'}</p>
                        </div>
                    )}

                    {activeTab === 'reviews' && (
                        <div className="space-y-4">
                            {reviews.length === 0 && (
                                <EmptyState icon={Star} title="No reviews yet" description="Be the first to leave a review!" />
                            )}
                            {reviews.map(r => <ReviewCard key={r._id} review={r} />)}

                            {user && (
                                <div className="bg-white dark:bg-dark-card rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-card">
                                    <h3 className="font-bold text-slate-900 dark:text-white mb-4">Leave a Review</h3>
                                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Rating</label>
                                            <div className="flex gap-2">
                                                {[1, 2, 3, 4, 5].map(v => (
                                                    <button key={v} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: v }))}
                                                        className={`w-10 h-10 rounded-xl border-2 font-bold text-sm transition-all ${reviewForm.rating >= v ? 'bg-amber-400 border-amber-400 text-white' : 'border-slate-200 dark:border-slate-600 text-slate-400 hover:border-amber-300'}`}>
                                                        {v}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="flex gap-4">
                                            {[{ key: 'onTime', label: 'On Time' }, { key: 'undamaged', label: 'Undamaged' }].map(f => (
                                                <label key={f.key} className="flex items-center gap-2 cursor-pointer">
                                                    <input type="checkbox" checked={reviewForm[f.key]} onChange={e => setReviewForm(prev => ({ ...prev, [f.key]: e.target.checked }))} className="w-4 h-4 rounded text-blue-600" />
                                                    <span className="text-sm text-slate-600 dark:text-slate-400">{f.label}</span>
                                                </label>
                                            ))}
                                        </div>
                                        <textarea
                                            value={reviewForm.comment}
                                            onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                                            placeholder="Share your experience..."
                                            rows={3}
                                            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
                                        />
                                        {reviewError && <p className="text-sm text-red-500">{reviewError}</p>}
                                        <button type="submit" disabled={submittingReview} className="px-5 py-2.5 gradient-bg text-white text-sm font-semibold rounded-xl hover:opacity-90 disabled:opacity-60 transition-all">
                                            {submittingReview ? 'Submitting...' : 'Submit Review'}
                                        </button>
                                    </form>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Right Sidebar */}
                <div className="space-y-5">
                    {/* Owner card */}
                    <div className="bg-white dark:bg-dark-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-card">
                        <h3 className="font-bold text-slate-900 dark:text-white mb-4 text-sm">Listed by</h3>
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                                {resource.ownerId?.name?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                            <div>
                                <p className="font-semibold text-slate-900 dark:text-white">{resource.ownerId?.name || 'Unknown'}</p>
                                <StarRating rating={resource.ownerId?.rating || 0} size={12} showValue />
                            </div>
                        </div>
                    </div>

                    {/* Booking card */}
                    {resource.ownerId?._id !== user?._id && (
                        <div className="bg-white dark:bg-dark-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-card">
                            <h3 className="font-bold text-slate-900 dark:text-white mb-1">Request to Borrow</h3>
                            {requestSuccess ? (
                                <div className="py-6 text-center">
                                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <CheckCircle size={24} className="text-emerald-600" />
                                    </div>
                                    <p className="font-semibold text-slate-900 dark:text-white mb-1">Request Sent!</p>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">The owner will review your request.</p>
                                </div>
                            ) : (
                                <>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Select your borrow dates:</p>
                                    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 mb-4">
                                        <Calendar selectRange onChange={setDateRange} value={dateRange} minDate={new Date()} />
                                    </div>
                                    {requestError && (
                                        <div className="mb-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3">{requestError}</div>
                                    )}
                                    <button
                                        onClick={handleRequest}
                                        disabled={!resource.isAvailable || isRequesting}
                                        className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${resource.isAvailable
                                            ? 'gradient-bg text-white hover:opacity-90 shadow-sm'
                                            : 'bg-slate-100 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
                                            }`}
                                    >
                                        {!resource.isAvailable ? 'Item Unavailable' : isRequesting ? 'Sending...' : 'Send Borrow Request'}
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ResourceDetails;
