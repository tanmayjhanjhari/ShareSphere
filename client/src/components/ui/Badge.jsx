const categoryColors = {
    Tools: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    Electronics: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    Books: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    Sports: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
    Clothing: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
    Furniture: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    Kitchen: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
    Other: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
};

const statusColors = {
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    returned: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    available: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    unavailable: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
};

const Badge = ({ label, type = 'category', className = '' }) => {
    const colorMap = type === 'status' ? statusColors : categoryColors;
    const colorClass = colorMap[label] || 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300';

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass} ${className}`}>
            {label}
        </span>
    );
};

export default Badge;
