import { Shield, Users, Leaf, Globe } from 'lucide-react';
import { motion } from 'framer-motion';

const AboutPage = () => {
    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            {/* Header / Hero */}
            <div className="bg-indigo-600 text-white py-20 px-4 text-center">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl font-extrabold mb-4"
                >
                    Redefining Community Trust
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
                    className="text-indigo-100 text-lg md:text-xl max-w-2xl mx-auto"
                >
                    ShareSphere is a hyper-local platform that allows users to share, lend, and borrow resources within their community.
                </motion.p>
            </div>

            {/* Content */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Feature 1 */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white p-8 rounded-2xl shadow-md border border-slate-100 text-center">
                        <div className="h-16 w-16 mx-auto bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-6">
                            <Users size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Community First</h3>
                        <p className="text-slate-500 leading-relaxed text-sm">We believe in neighborhood economies. Connect with verified people living right around you.</p>
                    </motion.div>

                    {/* Feature 2 */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white p-8 rounded-2xl shadow-md border border-slate-100 text-center">
                        <div className="h-16 w-16 mx-auto bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
                            <Leaf size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Sustainability</h3>
                        <p className="text-slate-500 leading-relaxed text-sm">Reduce massive global waste by borrowing power tools and electronics instead of buying new ones.</p>
                    </motion.div>

                    {/* Feature 3 */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white p-8 rounded-2xl shadow-md border border-slate-100 text-center">
                        <div className="h-16 w-16 mx-auto bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-6">
                            <Shield size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Trust Points</h3>
                        <p className="text-slate-500 leading-relaxed text-sm">Our dynamic Trust Points system ensures that reliable community members are rewarded fairly.</p>
                    </motion.div>

                    {/* Feature 4 */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-white p-8 rounded-2xl shadow-md border border-slate-100 text-center">
                        <div className="h-16 w-16 mx-auto bg-cyan-100 text-cyan-600 rounded-full flex items-center justify-center mb-6">
                            <Globe size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Map Discovery</h3>
                        <p className="text-slate-500 leading-relaxed text-sm">Find tools based on geographic proximity. A seamless interactive map makes borrowing simple.</p>
                    </motion.div>
                </div>

                <div className="mt-20 bg-white rounded-2xl shadow-sm border border-slate-200 p-8 md:p-12">
                    <h2 className="text-3xl font-bold text-slate-900 mb-6 text-center">Our Story</h2>
                    <div className="prose prose-indigo max-w-4xl mx-auto text-slate-600 leading-loose">
                        <p className="mb-4">
                            ShareSphere was built out of a simple frustration: needing a high-powered drill for exactly 15 minutes of work, and realizing the only option was a $200 hardware store purchase.
                        </p>
                        <p className="mb-4">
                            We recognized that neighborhoods are filled with dormant assets—a lawnmower sitting unused for 6 days a week, a ladder collecting dust, or an expertise in plumbing that a neighbor desperately needs. By digitizing the traditional "cup of sugar" lending model, we aim to forge stronger local networks.
                        </p>
                        <p>
                            We aren't a rental corporation. We are the infrastructure that scales local trust safely and efficiently. Welcome to ShareSphere.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AboutPage;
