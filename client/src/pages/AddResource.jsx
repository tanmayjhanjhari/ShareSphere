import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Upload, ChevronRight, Check } from 'lucide-react';
import { ResourceContext } from '../contexts/ResourceContext';

const CATEGORIES = ['Tools', 'Electronics', 'Books', 'Sports', 'Clothing', 'Furniture', 'Kitchen', 'Other'];
const CONDITIONS = ['new', 'like-new', 'good', 'fair', 'poor'];

const AddResource = () => {
    const [form, setForm] = useState({
        title: '', description: '', category: '', condition: '',
        images: '', lat: '', lng: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { createResource } = useContext(ResourceContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        const payload = {
            title: form.title,
            description: form.description,
            category: form.category,
            condition: form.condition,
            images: form.images ? [form.images] : [],
            coordinates: form.lat && form.lng ? [parseFloat(form.lng), parseFloat(form.lat)] : undefined,
        };
        const result = await createResource(payload);
        setLoading(false);
        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message);
        }
    };

    const InputField = ({ label, name, type = 'text', placeholder, required = false }) => (
        <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
            <input
                type={type}
                value={form[name]}
                onChange={e => setForm({ ...form, [name]: e.target.value })}
                placeholder={placeholder}
                required={required}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
            />
        </div>
    );

    return (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
            <div className="mb-8">
                <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1">Share a Resource</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm">List an item you're willing to lend to your community.</p>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-dark-card rounded-2xl border border-slate-200 dark:border-slate-700 shadow-card overflow-hidden"
            >
                {/* Header gradient bar */}
                <div className="h-2 animated-gradient" />

                <div className="p-6 sm:p-8">
                    {error && (
                        <div className="mb-6 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <InputField label="Resource Title" name="title" placeholder="e.g., Black & Decker Power Drill" required />

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description<span className="text-red-500 ml-0.5">*</span></label>
                            <textarea
                                value={form.description}
                                onChange={e => setForm({ ...form, description: e.target.value })}
                                placeholder="Describe the item, its usage, and any special notes..."
                                required
                                rows={4}
                                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all resize-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Category<span className="text-red-500 ml-0.5">*</span></label>
                                <select
                                    value={form.category}
                                    onChange={e => setForm({ ...form, category: e.target.value })}
                                    required
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                                >
                                    <option value="">Select category...</option>
                                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Condition<span className="text-red-500 ml-0.5">*</span></label>
                                <select
                                    value={form.condition}
                                    onChange={e => setForm({ ...form, condition: e.target.value })}
                                    required
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                                >
                                    <option value="">Select condition...</option>
                                    {CONDITIONS.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
                                </select>
                            </div>
                        </div>

                        <InputField label="Image URL" name="images" placeholder="https://example.com/image.jpg (optional)" />

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Location Coordinates <span className="text-slate-400 font-normal">(for map display)</span></label>
                            <div className="grid grid-cols-2 gap-3">
                                <input
                                    type="number"
                                    step="any"
                                    value={form.lat}
                                    onChange={e => setForm({ ...form, lat: e.target.value })}
                                    placeholder="Latitude (e.g. 37.77)"
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                                />
                                <input
                                    type="number"
                                    step="any"
                                    value={form.lng}
                                    onChange={e => setForm({ ...form, lng: e.target.value })}
                                    placeholder="Longitude (e.g. -122.41)"
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-3 px-6 gradient-bg text-white font-semibold rounded-xl hover:opacity-90 active:scale-[0.98] disabled:opacity-60 transition-all shadow-lg"
                        >
                            {loading ? (
                                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <><Upload size={18} /> Share Resource</>
                            )}
                        </button>
                    </form>
                </div>
            </motion.div>
        </div>
    );
};

export default AddResource;
