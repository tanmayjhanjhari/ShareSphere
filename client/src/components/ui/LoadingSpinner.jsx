const LoadingSpinner = ({ fullscreen = false, size = 'md' }) => {
    const sizes = {
        sm: 'h-5 w-5 border-2',
        md: 'h-10 w-10 border-2',
        lg: 'h-14 w-14 border-2',
    };

    const spinner = (
        <div className="flex flex-col items-center gap-3">
            <div className={`${sizes[size]} rounded-full border-slate-200 dark:border-slate-700 border-t-blue-600 animate-spin`} />
            <p className="text-sm text-slate-500 dark:text-slate-400">Loading...</p>
        </div>
    );

    if (fullscreen) {
        return (
            <div className="flex-1 flex items-center justify-center min-h-[60vh]">
                {spinner}
            </div>
        );
    }

    return spinner;
};

export default LoadingSpinner;
