const EmptyState = ({ icon: Icon, title, description, action }) => {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            {Icon && (
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
                    <Icon size={32} className="text-slate-400 dark:text-slate-500" />
                </div>
            )}
            <h3 className="text-slate-800 dark:text-slate-200 font-semibold text-lg mb-1">{title}</h3>
            {description && (
                <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs">{description}</p>
            )}
            {action && (
                <div className="mt-5">{action}</div>
            )}
        </div>
    );
};

export default EmptyState;
