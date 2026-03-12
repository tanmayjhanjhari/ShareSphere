import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, MapPin, UserPlus } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';

const RegisterPage = () => {
    const [form, setForm] = useState({ name: '', email: '', password: '', location: '' });
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        const result = await register(form);
        setLoading(false);
        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message);
        }
    };

    const fields = [
        { key: 'name', label: 'Full Name', icon: User, type: 'text', placeholder: 'John Smith' },
        { key: 'email', label: 'Email Address', icon: Mail, type: 'email', placeholder: 'you@example.com' },
        { key: 'location', label: 'Your Location', icon: MapPin, type: 'text', placeholder: 'e.g. San Francisco, CA' },
    ];

    return (
        <div className="min-h-screen flex">
            {/* Left panel */}
            <div className="hidden lg:flex lg:w-1/2 animated-gradient flex-col items-center justify-center p-12 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.1),transparent_60%)]" />
                <div className="relative z-10 text-center">
                    <svg viewBox="0 0 60 60" fill="none" className="w-16 h-16 mx-auto mb-6">
                        <defs><linearGradient id="rl" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="rgba(255,255,255,0.9)" /><stop offset="100%" stopColor="rgba(255,255,255,0.5)" /></linearGradient></defs>
                        <circle cx="30" cy="12" r="7" fill="url(#rl)" /><circle cx="10" cy="44" r="7" fill="url(#rl)" /><circle cx="50" cy="44" r="7" fill="url(#rl)" />
                        <line x1="30" y1="19" x2="10" y2="37" stroke="rgba(255,255,255,0.7)" strokeWidth="3" strokeLinecap="round" />
                        <line x1="30" y1="19" x2="50" y2="37" stroke="rgba(255,255,255,0.7)" strokeWidth="3" strokeLinecap="round" />
                        <line x1="17" y1="44" x2="43" y2="44" stroke="rgba(255,255,255,0.7)" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                    <h2 className="text-4xl font-black text-white mb-4">Join ShareSphere</h2>
                    <p className="text-white/70 text-lg max-w-sm">Start sharing with your community today. Free forever.</p>
                    <div className="mt-10 space-y-3 text-left max-w-xs mx-auto">
                        {['✓ Free community account', '✓ Trust Points system', '✓ Borrow & share resources', '✓ Interactive map discovery'].map((f, i) => (
                            <div key={i} className="bg-white/10 rounded-xl px-4 py-2.5 backdrop-blur-sm border border-white/20">
                                <p className="text-white text-sm font-medium">{f}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right — form */}
            <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 dark:bg-dark-bg">
                <motion.div
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md"
                >
                    <div className="flex items-center gap-2 mb-8 lg:hidden">
                        <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8">
                            <defs><linearGradient id="rml" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#2563EB" /><stop offset="100%" stopColor="#EF4444" /></linearGradient></defs>
                            <circle cx="18" cy="8" r="4" fill="url(#rml)" /><circle cx="6" cy="26" r="4" fill="url(#rml)" /><circle cx="30" cy="26" r="4" fill="url(#rml)" />
                            <line x1="18" y1="12" x2="6" y2="22" stroke="url(#rml)" strokeWidth="2" strokeLinecap="round" /><line x1="18" y1="12" x2="30" y2="22" stroke="url(#rml)" strokeWidth="2" strokeLinecap="round" /><line x1="10" y1="26" x2="26" y2="26" stroke="url(#rml)" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        <span className="text-xl font-bold text-slate-900 dark:text-white">Share<span className="text-red-500">Sphere</span></span>
                    </div>

                    <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1">Create your account</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mb-8">Already have one?{' '}
                        <Link to="/login" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">Sign in</Link>
                    </p>

                    {error && (
                        <div className="mb-5 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {fields.map(({ key, label, icon: Icon, type, placeholder }) => (
                            <div key={key}>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{label}</label>
                                <div className="relative">
                                    <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type={type}
                                        value={form[key]}
                                        onChange={e => setForm({ ...form, [key]: e.target.value })}
                                        placeholder={placeholder}
                                        required={key !== 'location'}
                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    />
                                </div>
                            </div>
                        ))}

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
                            <div className="relative">
                                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type={showPw ? 'text' : 'password'}
                                    value={form.password}
                                    onChange={e => setForm({ ...form, password: e.target.value })}
                                    placeholder="Min. 6 characters"
                                    required
                                    minLength={6}
                                    className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                />
                                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-3 px-6 gradient-bg text-white font-semibold rounded-xl hover:opacity-90 active:scale-[0.98] disabled:opacity-60 transition-all shadow-lg mt-2"
                        >
                            {loading ? (
                                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <><UserPlus size={18} /> Create Account</>
                            )}
                        </button>
                    </form>
                </motion.div>
            </div>
        </div>
    );
};

export default RegisterPage;
