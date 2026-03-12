/**
 * ShareSphere – Demo Data Seed Script
 * Run with: node scripts/seedDemo.js
 *
 * Creates 2 demo users and 12 diverse resources across categories.
 */

require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sharesphere';

// Minimal inline schemas so we don't need to import from src/
const userSchema = new mongoose.Schema({
    name: String, email: { type: String, unique: true }, password: String,
    phone: String, location: String, profilePhoto: { type: String, default: '' },
    rating: { type: Number, default: 0 }, reviewsCount: { type: Number, default: 0 },
    trustPoints: { type: Number, default: 100 },
}, { timestamps: true });

const resourceSchema = new mongoose.Schema({
    title: String, description: String, category: String, images: [String],
    ownerId: mongoose.Schema.Types.ObjectId,
    location: { type: { type: String, default: 'Point' }, coordinates: [Number] },
    availabilitySchedule: { type: String, default: 'Flexible' },
    condition: String, rating: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true },
    isPaused: { type: Boolean, default: false },
    currentBorrowId: { type: mongoose.Schema.Types.ObjectId, default: null },
}, { timestamps: true });
resourceSchema.index({ location: '2dsphere' });

const User = mongoose.models.User || mongoose.model('User', userSchema);
const Resource = mongoose.models.Resource || mongoose.model('Resource', resourceSchema);

const seed = async () => {
    await mongoose.connect(MONGO_URI);
    console.log('🔌 Connected to MongoDB:', MONGO_URI);

    // ─── Create / fetch demo users ─────────────────────────────────────────────
    const password = await bcrypt.hash('demo1234', 10);

    let alice = await User.findOne({ email: 'alice@demo.com' });
    if (!alice) {
        alice = await User.create({
            name: 'Alice Johnson', email: 'alice@demo.com', password,
            phone: '555-0101', location: 'San Francisco, CA',
            rating: 4.8, reviewsCount: 12, trustPoints: 145,
        });
        console.log('✅ Created user: alice@demo.com');
    } else {
        console.log('ℹ️  User alice@demo.com already exists');
    }

    let bob = await User.findOne({ email: 'bob@demo.com' });
    if (!bob) {
        bob = await User.create({
            name: 'Bob Martinez', email: 'bob@demo.com', password,
            phone: '555-0202', location: 'Oakland, CA',
            rating: 4.5, reviewsCount: 8, trustPoints: 120,
        });
        console.log('✅ Created user: bob@demo.com');
    } else {
        console.log('ℹ️  User bob@demo.com already exists');
    }

    // ─── Demo resources ───────────────────────────────────────────────────────
    const resources = [
        // Alice's listings
        { ownerId: alice._id, title: 'DeWalt Power Drill Set', category: 'Tools', condition: 'like-new', rating: 4.9, isAvailable: true, images: ['https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400'], description: 'Professional 20V DeWalt drill with complete bit set and two batteries. Perfect for home improvement projects.', coordinates: [-122.4194, 37.7749] },
        { ownerId: alice._id, title: 'Canon DSLR Camera EOS 200D', category: 'Electronics', condition: 'good', rating: 4.7, isAvailable: true, images: ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400'], description: 'Entry-level DSLR with kit lens 18-55mm. Great for beginners and events. Comes with memory card and bag.', coordinates: [-122.4194, 37.7749] },
        { ownerId: alice._id, title: 'Camping Tent (4-Person)', category: 'Sports', condition: 'good', rating: 4.6, isAvailable: false, images: ['https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=400'], description: 'Coleman 4-person weatherproof tent. Sets up in under 10 minutes. Includes all stakes and carrying bag.', coordinates: [-122.4194, 37.7749] },
        { ownerId: alice._id, title: 'KitchenAid Stand Mixer', category: 'Kitchen', condition: 'excellent', rating: 5.0, isAvailable: true, isPaused: true, images: ['https://images.unsplash.com/photo-1594228291790-33fae94c9d49?w=400'], description: 'Classic KitchenAid 5-qt stand mixer in red. Includes dough hook, flat beater, and whisk.', coordinates: [-122.4194, 37.7749] },
        { ownerId: alice._id, title: 'Mountain Bike – Trek 820', category: 'Sports', condition: 'good', rating: 4.4, isAvailable: true, images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400'], description: '21-speed mountain bike. Great for trails and casual rides. Helmet included. Fits riders 5\'6\"–6\'0\".', coordinates: [-122.4194, 37.7749] },
        { ownerId: alice._id, title: 'Acoustic Guitar – Yamaha F310', category: 'Other', condition: 'like-new', rating: 4.8, isAvailable: true, images: ['https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=400'], description: 'Yamaha F310 full-size acoustic guitar. Great sound for beginners and intermediate players. Comes with picks and strap.', coordinates: [-122.4194, 37.7749] },

        // Bob's listings
        { ownerId: bob._id, title: 'Makita Circular Saw', category: 'Tools', condition: 'good', rating: 4.5, isAvailable: true, images: ['https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=400'], description: '7-1/4" circular saw. Perfect for cutting plywood and lumber. Extra blade included.', coordinates: [-122.2711, 37.8044] },
        { ownerId: bob._id, title: 'iPad Pro 12.9" (2022)', category: 'Electronics', condition: 'excellent', rating: 4.9, isAvailable: true, images: ['https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400'], description: 'M2 iPad Pro with Apple Pencil 2nd gen. Great for design work, presentations, or just browsing.', coordinates: [-122.2711, 37.8044] },
        { ownerId: bob._id, title: 'Harry Potter Complete Book Set', category: 'Books', condition: 'good', rating: 4.3, isAvailable: true, images: ['https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400'], description: 'All 7 Harry Potter hardcover books in great condition. Minor shelf wear but all pages intact.', coordinates: [-122.2711, 37.8044] },
        { ownerId: bob._id, title: 'Foldable Study Desk', category: 'Furniture', condition: 'good', rating: 4.1, isAvailable: true, images: ['https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=400'], description: 'Compact foldable desk – perfect for small spaces or temporary work setups. 120x60cm working surface.', coordinates: [-122.2711, 37.8044] },
        { ownerId: bob._id, title: 'Nike Running Shoes (Size 42)', category: 'Clothing', condition: 'like-new', rating: 4.6, isAvailable: true, images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'], description: 'Nike Air Zoom Pegasus 38. Used twice. Size EU 42 / US 9. Perfect for short-term use before buying your own pair.', coordinates: [-122.2711, 37.8044] },
        { ownerId: bob._id, title: 'Portable Bluetooth Speaker – JBL Charge 5', category: 'Electronics', condition: 'excellent', rating: 4.8, isAvailable: false, isPaused: false, images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400'], description: 'JBL Charge 5 waterproof speaker. 20+ hours battery life. Great for outdoor events or beach trips.', coordinates: [-122.2711, 37.8044] },
    ];

    let created = 0;
    for (const r of resources) {
        const exists = await Resource.findOne({ title: r.title, ownerId: r.ownerId });
        if (!exists) {
            await Resource.create({
                ...r,
                location: { type: 'Point', coordinates: r.coordinates },
            });
            created++;
        }
    }

    console.log(`\n✅ Seeded ${created} new resources (${resources.length - created} already existed)`);
    console.log('\nDemo credentials:');
    console.log('  alice@demo.com  /  demo1234  (Trust: 145, Rating: 4.8)');
    console.log('  bob@demo.com    /  demo1234  (Trust: 120, Rating: 4.5)');
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected. Done!');
};

seed().catch(err => { console.error('Seed failed:', err); process.exit(1); });
