import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Search, MapPin, Shield, ArrowRight, Users, Package, Star, ChevronRight } from 'lucide-react';

const features = [
    { icon: MapPin, title: 'Hyper-Local Discovery', desc: 'Find resources near you using our interactive map and location-based search.', color: 'from-blue-500 to-cyan-500' },
    { icon: Shield, title: 'Trust Points System', desc: 'Community-driven reputation scores that reward responsible sharing behavior.', color: 'from-purple-500 to-pink-500' },
    { icon: Users, title: 'Community First', desc: 'Connect with verified neighbors and build real community relationships.', color: 'from-orange-500 to-red-500' },
];

const stats = [
    { value: '1,200+', label: 'Resources Shared' },
    { value: '850', label: 'Active Members' },
    { value: '$45k', label: 'Community Savings' },
    { value: '4.9/5', label: 'Trust Score' },
];

const steps = [
    { num: '01', title: 'Find or Post', desc: 'Browse resources on the map or list something you want to share.' },
    { num: '02', title: 'Connect & Borrow', desc: 'Send a borrow request and agree on dates with the owner.' },
    { num: '03', title: 'Return & Review', desc: 'Return it, review the experience, and grow your Trust Score.' },
];

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-white dark:bg-dark-bg">
            {/* Nav */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8">
                            <defs>
                                <linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#2563EB" />
                                    <stop offset="100%" stopColor="#EF4444" />
                                </linearGradient>
                            </defs>
                            <circle cx="18" cy="8" r="4" fill="url(#lg1)" />
                            <circle cx="6" cy="26" r="4" fill="url(#lg1)" />
                            <circle cx="30" cy="26" r="4" fill="url(#lg1)" />
                            <line x1="18" y1="12" x2="6" y2="22" stroke="url(#lg1)" strokeWidth="2" strokeLinecap="round" />
                            <line x1="18" y1="12" x2="30" y2="22" stroke="url(#lg1)" strokeWidth="2" strokeLinecap="round" />
                            <line x1="10" y1="26" x2="26" y2="26" stroke="url(#lg1)" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        <span className="font-bold text-xl text-slate-900 dark:text-white tracking-tight">
                            Share<span className="text-red-500">Sphere</span>
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link to="/login" className="text-slate-600 dark:text-slate-300 text-sm font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                            Log In
                        </Link>
                        <Link to="/register" className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
                            Get Started
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
                {/* Animated gradient background */}
                <div className="absolute inset-0 animated-gradient opacity-90" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(239,68,68,0.3),transparent_50%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(124,58,237,0.3),transparent_50%)]" />

                {/* Floating dots grid */}
                <div className="absolute inset-0 opacity-10"
                    style={{
                        backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                    }}
                />

                <div className="relative max-w-5xl mx-auto px-4 text-center py-24">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                    >
                        <span className="inline-block px-4 py-1.5 rounded-full bg-white/20 text-white text-sm font-medium mb-8 backdrop-blur-sm border border-white/30">
                            🌍 Community Resource Sharing Platform
                        </span>
                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.05] tracking-tight mb-6">
                            Share & Discover
                            <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-300">
                                Local Resources
                            </span>
                        </h1>
                        <p className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto mb-10 leading-relaxed">
                            A hyper-local community platform to share, lend, and borrow resources from your neighbors — powered by trust and proximity.
                        </p>
                        <div className="flex flex-wrap justify-center gap-4">
                            <Link to="/register" className="flex items-center gap-2 px-7 py-3.5 bg-white text-blue-700 font-bold rounded-2xl hover:bg-blue-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
                                <Package size={18} />
                                Start Sharing
                            </Link>
                            <Link to="/browse" className="flex items-center gap-2 px-7 py-3.5 bg-white/15 text-white font-semibold rounded-2xl border border-white/30 backdrop-blur-sm hover:bg-white/25 transition-all">
                                <Search size={18} />
                                Explore Resources
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                    </motion.div>
                </div>

                {/* Wave divider */}
                <div className="absolute bottom-0 left-0 right-0">
                    <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
                        <path d="M0 80L60 66.7C120 53.3 240 26.7 360 16C480 5.3 600 10.7 720 26.7C840 42.7 960 69.3 1080 74.7C1200 80 1320 64 1380 56L1440 48V80H1380C1320 80 1200 80 1080 80C960 80 840 80 720 80C600 80 480 80 360 80C240 80 120 80 60 80H0Z" fill="white" />
                    </svg>
                </div>
            </section>

            {/* Stats */}
            <section className="py-16 bg-white dark:bg-dark-bg">
                <div className="max-w-5xl mx-auto px-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((s, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="text-center"
                            >
                                <div className="text-3xl sm:text-4xl font-black gradient-text mb-1">{s.value}</div>
                                <div className="text-slate-500 dark:text-slate-400 text-sm">{s.label}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-20 bg-slate-50 dark:bg-slate-900">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-4">Why Choose ShareSphere?</h2>
                        <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">Building sustainable, trust-based local economies one neighborhood at a time.</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {features.map((f, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.15 }}
                                className="bg-white dark:bg-dark-card rounded-2xl p-8 shadow-card border border-slate-200 dark:border-slate-700 hover:shadow-card-hover transition-all hover:-translate-y-1"
                            >
                                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-5 shadow-sm`}>
                                    <f.icon size={26} className="text-white" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{f.title}</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-20 bg-white dark:bg-dark-bg">
                <div className="max-w-5xl mx-auto px-4 text-center">
                    <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-4">How It Works</h2>
                    <p className="text-slate-500 dark:text-slate-400 mb-16">Three simple steps to start sharing with your community.</p>
                    <div className="grid md:grid-cols-3 gap-8 relative">
                        <div className="hidden md:block absolute top-10 left-[20%] right-[20%] h-px bg-gradient-to-r from-blue-300 via-purple-300 to-red-300" />
                        {steps.map((s, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.2 }}
                                className="relative z-10 flex flex-col items-center"
                            >
                                <div className="w-20 h-20 rounded-full animated-gradient flex items-center justify-center text-white text-2xl font-black mb-5 shadow-lg">
                                    {s.num}
                                </div>
                                <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-2">{s.title}</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm px-4">{s.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                    <div className="mt-16">
                        <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 gradient-bg text-white font-bold rounded-2xl hover:opacity-90 transition-opacity shadow-xl">
                            Join the Community
                            <ChevronRight size={18} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-900 py-12 text-center">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex items-center justify-center gap-2 mb-3">
                        <svg viewBox="0 0 36 36" fill="none" className="w-7 h-7">
                            <defs>
                                <linearGradient id="lg2" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#2563EB" />
                                    <stop offset="100%" stopColor="#EF4444" />
                                </linearGradient>
                            </defs>
                            <circle cx="18" cy="8" r="4" fill="url(#lg2)" />
                            <circle cx="6" cy="26" r="4" fill="url(#lg2)" />
                            <circle cx="30" cy="26" r="4" fill="url(#lg2)" />
                            <line x1="18" y1="12" x2="6" y2="22" stroke="url(#lg2)" strokeWidth="2" strokeLinecap="round" />
                            <line x1="18" y1="12" x2="30" y2="22" stroke="url(#lg2)" strokeWidth="2" strokeLinecap="round" />
                            <line x1="10" y1="26" x2="26" y2="26" stroke="url(#lg2)" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        <span className="text-white font-bold text-lg">Share<span className="text-red-400">Sphere</span></span>
                    </div>
                    <p className="text-slate-500 text-sm mb-6">Building sustainable, hyper-local economies through trust.</p>
                    <p className="text-slate-600 text-xs border-t border-slate-800 pt-6">
                        © {new Date().getFullYear()} ShareSphere. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
