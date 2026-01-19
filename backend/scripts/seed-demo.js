// Seed script to create demo data for testing
// Run with: node scripts/seed-demo.js

const API_URL = 'http://localhost:3000';

async function seed() {
    console.log('🌱 Seeding demo data...\n');

    try {
        // 1. Create a demo owner user
        console.log('Creating demo owner...');
        let owner;
        try {
            const registerRes = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: 'owner@demo.com',
                    password: 'demo123',
                    full_name: 'Demo Owner',
                    role: 'owner'
                })
            });
            owner = await registerRes.json();
            console.log('✓ Owner created:', owner.email || owner.message);
        } catch (e) {
            console.log('  Owner might already exist');
        }

        // Login as owner to get token
        console.log('Logging in as owner...');
        const loginRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'owner@demo.com',
                password: 'demo123'
            })
        });
        const loginData = await loginRes.json();
        const token = loginData.access_token;
        const ownerId = loginData.user?.id || loginData.id;

        if (!token) {
            console.error('Failed to login. Is the backend running?');
            return;
        }
        console.log('✓ Logged in, token obtained');

        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };

        // 2. Create a salon
        console.log('\nCreating demo salon...');
        let salonId;
        try {
            const salonRes = await fetch(`${API_URL}/salons`, {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    name: 'Demo Salon',
                    address: '123 Main Street',
                    phone: '+1 555-0123',
                    email: 'info@demosalon.com',
                    ownerId: ownerId
                })
            });
            const salon = await salonRes.json();
            salonId = salon.id;
            console.log('✓ Salon created:', salon.name || salon.message);
        } catch (e) {
            console.log('  Salon creation error:', e.message);
        }

        if (!salonId) {
            // Try to get existing salon
            const salonsRes = await fetch(`${API_URL}/salons`, { headers });
            const salons = await salonsRes.json();
            if (salons.length > 0) {
                salonId = salons[0].id;
                console.log('  Using existing salon:', salons[0].name);
            }
        }

        if (!salonId) {
            console.error('No salon available. Stopping seed.');
            return;
        }

        // 3. Create services
        console.log('\nCreating services...');
        const services = [
            { name: 'Haircut', duration: 30, price: 35, category: 'Hair' },
            { name: 'Hair Coloring', duration: 90, price: 120, category: 'Hair' },
            { name: 'Blowout', duration: 45, price: 55, category: 'Hair' },
            { name: 'Manicure', duration: 30, price: 25, category: 'Nails' },
            { name: 'Pedicure', duration: 45, price: 40, category: 'Nails' },
            { name: 'Facial', duration: 60, price: 80, category: 'Skincare' },
            { name: 'Massage', duration: 60, price: 90, category: 'Wellness' }
        ];

        for (const svc of services) {
            try {
                await fetch(`${API_URL}/services`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({ ...svc, salonId })
                });
                console.log(`  ✓ ${svc.name}`);
            } catch (e) {
                console.log(`  - ${svc.name} (may exist)`);
            }
        }

        // 4. Create products
        console.log('\nCreating products...');
        const products = [
            { name: 'Shampoo Professional', category: 'Hair', cost_price: 8, sell_price: 24, stock_quantity: 50 },
            { name: 'Conditioner Deluxe', category: 'Hair', cost_price: 10, sell_price: 28, stock_quantity: 45 },
            { name: 'Hair Mask Treatment', category: 'Hair', cost_price: 15, sell_price: 45, stock_quantity: 30 },
            { name: 'Styling Gel', category: 'Hair', cost_price: 5, sell_price: 18, stock_quantity: 60 },
            { name: 'Nail Polish Set', category: 'Nails', cost_price: 12, sell_price: 35, stock_quantity: 40 },
            { name: 'Cuticle Oil', category: 'Nails', cost_price: 4, sell_price: 15, stock_quantity: 55 },
            { name: 'Face Moisturizer', category: 'Skincare', cost_price: 20, sell_price: 55, stock_quantity: 25 },
            { name: 'Face Cleanser', category: 'Skincare', cost_price: 12, sell_price: 32, stock_quantity: 35 },
            { name: 'Sunscreen SPF50', category: 'Skincare', cost_price: 8, sell_price: 28, stock_quantity: 3 }, // Low stock for alert
            { name: 'Massage Oil', category: 'Wellness', cost_price: 6, sell_price: 22, stock_quantity: 40 }
        ];

        for (const prod of products) {
            try {
                await fetch(`${API_URL}/pos/products`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({ ...prod, salonId, low_stock_threshold: 5 })
                });
                console.log(`  ✓ ${prod.name}`);
            } catch (e) {
                console.log(`  - ${prod.name} (may exist)`);
            }
        }

        // 5. Create staff users
        console.log('\nCreating staff members...');
        const staffMembers = [
            { email: 'sarah@demo.com', full_name: 'Sarah Smith', role: 'staff' },
            { email: 'mike@demo.com', full_name: 'Mike Johnson', role: 'staff' },
            { email: 'emma@demo.com', full_name: 'Emma Davis', role: 'staff' }
        ];

        for (const staff of staffMembers) {
            try {
                await fetch(`${API_URL}/auth/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...staff, password: 'demo123' })
                });
                console.log(`  ✓ ${staff.full_name}`);
            } catch (e) {
                console.log(`  - ${staff.full_name} (may exist)`);
            }
        }

        console.log('\n✅ Seed complete!');
        console.log('\n📋 Demo Credentials:');
        console.log('   Email: owner@demo.com');
        console.log('   Password: demo123');
        console.log('\n   Staff: sarah@demo.com, mike@demo.com, emma@demo.com (password: demo123)');

    } catch (error) {
        console.error('Seed error:', error);
    }
}

seed();
