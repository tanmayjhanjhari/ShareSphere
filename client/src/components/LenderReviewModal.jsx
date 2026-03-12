import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, CheckCircle } from 'lucide-react';
import api from '../services/api';

const LenderReviewModal = ({ borrowRequest, onClose, onReviewed }) => {
    const [lenderRating, setLenderRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [lenderFeedback, setLenderFeedback] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const borrowerName = borrowRequest?.borrowerId?.name || 'the borrower';
    const resourceTitle = borrowRequest?.resourceId?.title || 'this resource';

    const handleSubmit = async () => {
        if (!lenderRating) { setError('Please select a rating'); return; }
        setLoading(true);
        setError('');
        try {
            const { data } = await api.post(`/borrow/${borrowRequest._id}/lender-review`, {
                lenderRating,
                lenderFeedback: lenderFeedback || undefined,
            });
            setSuccess(true);
            onReviewed && onReviewed(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit review');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            <>
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
                />
                <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94, y: 20 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm z-50 bg-white dark:bg-dark-card rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
                >
                    <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                        <div>
                            <h3 className="font-bold text-slate-900 dark:text-white">Rate the Borrower</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[220px]">{resourceTitle}</p>
                        </div>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="p-6">
                        {success ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-4">
                                <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle size={28} className="text-emerald-600" />
                                </div>
                                <h4 className="font-bold text-slate-900 dark:text-white mb-1">Review Submitted!</h4>
                                <p className="text-slate-500 dark:text-slate-400 text-sm">{borrowerName}'s trust score has been updated.</p>
                                <button onClick={onClose} className="mt-4 px-5 py-2 gradient-bg text-white font-semibold rounded-xl text-sm hover:opacity-90 transition-all">
                                    Done
                                </button>
                            </motion.div>
                        ) : (
                            <div className="space-y-4">
                                {/* Borrower info */}
                                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                                        {borrowerName.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white text-sm">{borrowerName}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Returned in <span className={`font-medium capitalize ${borrowRequest?.returnCondition === 'excellent' ? 'text-emerald-600' :
                                                    borrowRequest?.returnCondition === 'good' ? 'text-blue-600' : 'text-red-500'
                                                }`}>{borrowRequest?.returnCondition || 'unknown'}</span> condition
                                        </p>
                                    </div>
                                </div>

                                {/* Rating */}
                                <div>
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">How was <span className="text-blue-600 dark:text-blue-400">{borrowerName}</span> as a borrower?</p>
                                    <div className="flex items-center gap-2">
                                        {[1, 2, 3, 4, 5].map(v => (
                                            <button key={v} onMouseEnter={() => setHoverRating(v)} onMouseLeave={() => setHoverRating(0)} onClick={() => setLenderRating(v)} className="transition-transform hover:scale-110">
                                                <Star size={28} className={`${(hoverRating || lenderRating) >= v ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'} transition-colors`} />
                                            </button>
                                        ))}
                                        {lenderRating > 0 && <span className="text-sm text-slate-500 ml-1">{lenderRating}/5</span>}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                        Feedback <span className="text-slate-400 font-normal">(optional)</span>
                                    </label>
                                    <textarea
                                        value={lenderFeedback}
                                        onChange={e => setLenderFeedback(e.target.value)}
                                        placeholder="Would you lend to this person again? Any notes..."
                                        rows={3}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
                                    />
                                </div>

                                {error && (
                                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">
                                        {error}
                                    </div>
                                )}

                                <button
                                    onClick={handleSubmit}
                                    disabled={loading}
                                    className="w-full py-2.5 gradient-bg text-white text-sm font-semibold rounded-xl hover:opacity-90 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
                                >
                                    {loading ? <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Submit Review'}
                                </button>
                            </div>
                        )}
                    </div>
                </motion.div>
            </>
        </AnimatePresence>
    );
};

export default LenderReviewModal;
