import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Package, Clock, Calendar, PauseCircle, Star } from 'lucide-react';
import Badge from './ui/Badge';
import StarRating from './ui/StarRating';

const ResourceCard = ({ resource, onRequestClick }) => {
    const { _id, title, description, category, condition, images, rating, isAvailable, isPaused, ownerId, currentBorrowId } = resource;

    const borrower = currentBorrowId?.borrowerId;
    const borrowStart = currentBorrowId?.startDate
        ? new Date(currentBorrowId.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : null;
    const borrowEnd = currentBorrowId?.endDate
        ? new Date(currentBorrowId.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : null;

    // Determine display state
    const isActuallyBorrowed = !isAvailable && currentBorrowId;
    const isOwnerPaused = isPaused;
    const canBorrow = isAvailable && !isPaused;

    return (
        <motion.div
            whileHover={{ y: -4, boxShadow: canBorrow ? '0 20px 40px rgba(37,99,235,0.12)' : undefined }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-dark-card rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col group"
        >
            {/* Image / Placeholder */}
            <Link to={`/resources/${_id}`} className="block">
                <div className="relative h-44 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 overflow-hidden">
                    {images && images.length > 0 ? (
                        <img
                            src={images[0]}
                            alt={title}
                            className={`w-full h-full object-cover transition-transform duration-300 ${canBorrow ? 'group-hover:scale-105' : ''}`}
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Package size={40} className="text-slate-300 dark:text-slate-600" />
                        </div>
                    )}

                    {/* ── Paused by owner overlay ── */}
                    {isOwnerPaused && !isActuallyBorrowed && (
                        <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px] flex flex-col items-center justify-center">
                            <div className="bg-white/90 dark:bg-slate-900/90 rounded-xl px-3 py-2.5 text-center shadow-lg">
                                <div className="flex items-center gap-1.5 justify-center mb-0.5">
                                    <PauseCircle size={14} className="text-amber-500" />
                                    <span className="text-xs font-bold text-slate-800 dark:text-white">Paused by Owner</span>
                                </div>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Temporarily unavailable</p>
                            </div>
                        </div>
                    )}

                    {/* ── Currently borrowed overlay ── */}
                    {isActuallyBorrowed && !isOwnerPaused && (
                        <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex flex-col items-center justify-center">
                            <div className="bg-white/90 dark:bg-slate-900/90 rounded-xl px-3 py-2 text-center shadow-lg">
                                <div className="flex items-center gap-1.5 justify-center mb-1">
                                    <Clock size={13} className="text-amber-500" />
                                    <span className="text-xs font-bold text-slate-800 dark:text-white">Currently Borrowed</span>
                                </div>
                                {borrower && (
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400">by {borrower.name}</p>
                                )}
                                {borrowStart && borrowEnd && (
                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 flex items-center gap-1 justify-center">
                                        <Calendar size={9} />
                                        {borrowStart} → {borrowEnd}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ── Available badge ── */}
                    {canBorrow && (
                        <div className="absolute top-3 right-3">
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/90 text-white shadow-sm">
                                Available
                            </span>
                        </div>
                    )}
                </div>
            </Link>

            {/* Content */}
            <div className="p-4 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-2 mb-2">
                    <Link to={`/resources/${_id}`} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        <h3 className="font-semibold text-slate-900 dark:text-white text-sm leading-snug line-clamp-2">
                            {title}
                        </h3>
                    </Link>
                    {category && <Badge label={category} />}
                </div>

                {description && (
                    <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed line-clamp-2 mb-3">
                        {description}
                    </p>
                )}

                <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                    <StarRating rating={rating || 0} size={12} showValue />
                    {condition && <span className="text-xs text-slate-400 dark:text-slate-500 capitalize">{condition}</span>}
                </div>

                {/* Owner */}
                {ownerId && (
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0">
                            {ownerId.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{ownerId.name}</span>
                    </div>
                )}

                {/* CTA */}
                <button
                    onClick={() => canBorrow && onRequestClick && onRequestClick(resource)}
                    disabled={!canBorrow}
                    className={`mt-3 w-full py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${canBorrow
                            ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow-md'
                            : isOwnerPaused
                                ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 cursor-not-allowed border border-amber-200 dark:border-amber-800'
                                : 'bg-slate-100 dark:bg-slate-700/50 text-slate-400 cursor-not-allowed'
                        }`}
                >
                    {canBorrow ? 'Request to Borrow' : isOwnerPaused ? '⏸ Paused by Owner' : 'Currently Unavailable'}
                </button>
            </div>
        </motion.div>
    );
};

export default ResourceCard;
