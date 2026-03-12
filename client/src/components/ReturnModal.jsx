import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Package, Star, CheckCircle } from 'lucide-react';
import api from '../services/api';

const conditions = [
    { value: 'excellent', label: 'Excellent', emoji: '✅', desc: 'Like new, no issues', color: 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' },
    { value: 'good', label: 'Good', emoji: '👍', desc: 'Minor wear, fully functional', color: 'border-blue-400 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' },
    { value: 'damaged', label: 'Damaged', emoji: '⚠️', desc: 'Noticeable damage or defects', color: 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400' },
];

const ReturnModal = ({ borrowRequest, onClose, onReturned }) => {
    const [step, setStep] = useState(1); // 1: condition, 2: feedback+rating, 3: success
    const [returnCondition, setReturnCondition] = useState('');
    const [borrowerFeedback, setBorrowerFeedback] = useState('');
    const [borrowerRating, setBorrowerRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const resourceTitle = borrowRequest?.resourceId?.title || 'this resource';
    const ownerName = borrowRequest?.ownerId?.name || 'the owner';

    const handleSubmit = async () => {
        if (!returnCondition) { setError('Please select the return condition'); return; }
        setLoading(true);
        setError('');
        try {
            const { data } = await api.post(`/borrow/${borrowRequest._id}/return`, {
                returnCondition,
                borrowerFeedback: borrowerFeedback || undefined,
                borrowerRating: borrowerRating || undefined,
            });
            setStep(3);
            onReturned && onReturned(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit return. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const trustDelta = { excellent: '+10', good: '+5', damaged: '-20' };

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
                    className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 bg-white dark:bg-dark-card rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                        <div>
                            <h3 className="font-bold text-slate-900 dark:text-white text-lg">Return Resource</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[260px]">{resourceTitle}</p>
                        </div>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="p-6">
                        {/* Step 3: Success */}
                        {step === 3 && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-6">
                                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle size={32} className="text-emerald-600" />
                                </div>
                                <h4 className="font-bold text-slate-900 dark:text-white text-xl mb-2">Resource Returned!</h4>
                                <p className="text-slate-500 dark:text-slate-400 text-sm mb-1">
                                    Your Trust Score has been updated.
                                </p>
                                {returnCondition && (
                                    <p className="text-sm font-semibold mt-1">
                                        <span className={returnCondition === 'damaged' ? 'text-red-500' : 'text-emerald-600'}>
                                            {trustDelta[returnCondition]} Trust Points
                                        </span>
                                    </p>
                                )}
                                <p className="text-xs text-slate-400 mt-3">The owner has been notified and can now rate you.</p>
                                <button onClick={onClose} className="mt-5 px-6 py-2.5 gradient-bg text-white font-semibold rounded-xl text-sm hover:opacity-90 transition-all">
                                    Done
                                </button>
                            </motion.div>
                        )}

                        {/* Step 1 & 2 form */}
                        {step !== 3 && (
                            <div className="space-y-5">
                                {/* Progress */}
                                <div className="flex items-center gap-2 mb-2">
                                    {[1, 2].map(s => (
                                        <div key={s} className={`h-1 flex-1 rounded-full transition-colors ${step >= s ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'}`} />
                                    ))}
                                </div>

                                {step === 1 && (
                                    <motion.div key="step1" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                                            What condition is the item in?<span className="text-red-500 ml-0.5">*</span>
                                        </p>
                                        <div className="space-y-3">
                                            {conditions.map(c => (
                                                <button
                                                    key={c.value}
                                                    onClick={() => setReturnCondition(c.value)}
                                                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${returnCondition === c.value ? c.color + ' border-2' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'}`}
                                                >
                                                    <span className="text-2xl">{c.emoji}</span>
                                                    <div>
                                                        <p className="font-semibold text-sm text-slate-800 dark:text-slate-100">{c.label}</p>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400">{c.desc}</p>
                                                    </div>
                                                    {returnCondition === c.value && (
                                                        <div className="ml-auto">
                                                            <CheckCircle size={18} className="text-current" />
                                                        </div>
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                        {returnCondition && (
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 text-center">
                                                This will {returnCondition === 'damaged' ? 'reduce' : 'increase'} your Trust Score by <span className={`font-bold ${returnCondition === 'damaged' ? 'text-red-500' : 'text-emerald-500'}`}>{trustDelta[returnCondition]} pts</span>
                                            </p>
                                        )}
                                    </motion.div>
                                )}

                                {step === 2 && (
                                    <motion.div key="step2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                                Rate your experience with <span className="text-blue-600 dark:text-blue-400">{ownerName}</span>
                                            </p>
                                            <div className="flex items-center gap-2">
                                                {[1, 2, 3, 4, 5].map(v => (
                                                    <button
                                                        key={v}
                                                        onMouseEnter={() => setHoverRating(v)}
                                                        onMouseLeave={() => setHoverRating(0)}
                                                        onClick={() => setBorrowerRating(v)}
                                                        className="transition-transform hover:scale-110"
                                                    >
                                                        <Star size={28} className={`${(hoverRating || borrowerRating) >= v ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'} transition-colors`} />
                                                    </button>
                                                ))}
                                                {borrowerRating > 0 && <span className="text-sm text-slate-500 ml-1">{borrowerRating}/5</span>}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                                Share your experience <span className="text-slate-400 font-normal">(optional)</span>
                                            </label>
                                            <textarea
                                                value={borrowerFeedback}
                                                onChange={e => setBorrowerFeedback(e.target.value)}
                                                placeholder="How was your experience with this resource and owner?"
                                                rows={3}
                                                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
                                            />
                                        </div>
                                    </motion.div>
                                )}

                                {error && (
                                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">
                                        {error}
                                    </div>
                                )}

                                {/* Navigation buttons */}
                                <div className="flex gap-3 pt-2">
                                    {step === 2 && (
                                        <button onClick={() => setStep(1)} className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                            Back
                                        </button>
                                    )}
                                    {step === 1 && (
                                        <button
                                            onClick={() => { if (!returnCondition) { setError('Please select the return condition'); return; } setError(''); setStep(2); }}
                                            className="flex-1 py-2.5 gradient-bg text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-all"
                                        >
                                            Next: Rate Experience
                                        </button>
                                    )}
                                    {step === 2 && (
                                        <button
                                            onClick={handleSubmit}
                                            disabled={loading}
                                            className="flex-1 py-2.5 gradient-bg text-white text-sm font-semibold rounded-xl hover:opacity-90 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
                                        >
                                            {loading ? <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Submit Return'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </>
        </AnimatePresence>
    );
};

export default ReturnModal;
