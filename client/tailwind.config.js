/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            colors: {
                brand: {
                    blue: '#2563EB',
                    red: '#EF4444',
                    purple: '#7C3AED',
                },
                sidebar: '#0F172A',
                'dark-card': '#1E293B',
                'dark-bg': '#0F172A',
            },
            backgroundImage: {
                'brand-gradient': 'linear-gradient(135deg, #2563EB 0%, #7C3AED 50%, #EF4444 100%)',
                'hero-gradient': 'linear-gradient(135deg, #1E3A8A 0%, #4F46E5 40%, #7C3AED 70%, #BE185D 100%)',
            },
            boxShadow: {
                'card': '0 4px 24px rgba(0,0,0,0.06)',
                'card-hover': '0 20px 40px rgba(37,99,235,0.15)',
                'glow': '0 0 0 3px rgba(37, 99, 235, 0.2)',
            },
            animation: {
                'gradient-shift': 'gradient-shift 8s ease infinite',
            },
        },
    },
    plugins: [],
}
