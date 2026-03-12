import { createContext, useState, useEffect, useCallback } from 'react';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    // Initialize immediately from localStorage to prevent flash
    const [theme, setTheme] = useState(() => {
        const saved = localStorage.getItem('theme');
        if (saved === 'dark' || saved === 'light') return saved;
        // Respect OS preference as default
        return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    });

    // Apply class to <html> synchronously on every change
    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = useCallback(() => {
        setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
    }, []);

    const setDark = useCallback(() => setTheme('dark'), []);
    const setLight = useCallback(() => setTheme('light'), []);

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, setDark, setLight }}>
            {children}
        </ThemeContext.Provider>
    );
};
