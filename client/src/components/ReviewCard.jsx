import StarRating from './ui/StarRating';

const ReviewCard = ({ review }) => {
    const { reviewer, rating, comment, onTime, undamaged, createdAt } = review;
    const date = new Date(createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

    return (
        <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-slate-700 rounded-xl p-5">
            <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {reviewer?.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                        <p className="font-semibold text-slate-900 dark:text-white text-sm">{reviewer?.name || 'Anonymous'}</p>
                        <span className="text-xs text-slate-400">{date}</span>
                    </div>
                    <StarRating rating={rating} size={12} showValue={false} />
                    {comment && (
                        <p className="text-slate-600 dark:text-slate-400 text-sm mt-2 leading-relaxed">{comment}</p>
                    )}
                    {(onTime !== undefined || undamaged !== undefined) && (
                        <div className="flex gap-3 mt-3">
                            {onTime !== undefined && (
                                <span className={`text-xs px-2 py-0.5 rounded-full ${onTime ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
                                    {onTime ? '✓ On Time' : '✗ Late'}
                                </span>
                            )}
                            {undamaged !== undefined && (
                                <span className={`text-xs px-2 py-0.5 rounded-full ${undamaged ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
                                    {undamaged ? '✓ Good Condition' : '✗ Damaged'}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ReviewCard;
