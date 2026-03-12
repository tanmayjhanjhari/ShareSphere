import { Star } from 'lucide-react';

const StarRating = ({ rating = 0, max = 5, size = 14, showValue = true }) => {
    return (
        <div className="flex items-center gap-1">
            {Array.from({ length: max }).map((_, i) => (
                <Star
                    key={i}
                    size={size}
                    className={i < Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600'}
                />
            ))}
            {showValue && (
                <span className="text-xs text-slate-500 dark:text-slate-400 ml-0.5 font-medium">
                    {rating ? rating.toFixed(1) : 'New'}
                </span>
            )}
        </div>
    );
};

export default StarRating;
