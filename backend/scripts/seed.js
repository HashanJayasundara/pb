const Database = require('better-sqlite3');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const dbPath = path.join(__dirname, '..', 'pos_db.sqlite');
const db = new Database(dbPath);

function seed() {
    console.log('Seeding database...');

    // 1. Create a User (Owner)
    const ownerId = uuidv4();
    const ownerEmail = 'owner@example.com';

    // Check if owner exists
    const existingOwner = db.prepare('SELECT * FROM users WHERE email = ?').get(ownerEmail);

    let finalOwnerId = ownerId;

    if (!existingOwner) {
        db.prepare(`
      INSERT INTO users (id, email, password_hash, full_name, role, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).run(ownerId, ownerEmail, 'hashed_password_placeholder', 'Demo Owner', 'owner');
        console.log('Created Owner:', ownerId);
    } else {
        console.log('Owner already exists:', existingOwner.id);
        finalOwnerId = existingOwner.id;
    }

    // 2. Create a Salon
    const salonId = uuidv4();
    const existingSalon = db.prepare('SELECT * FROM salons WHERE ownerId = ?').get(finalOwnerId);

    let finalSalonId = salonId;

    if (!existingSalon) {
        db.prepare(`
      INSERT INTO salons (id, name, address, ownerId, created_at)
      VALUES (?, ?, ?, ?, datetime('now'))
    `).run(salonId, 'Luxe Salon & Spa', '123 Fashion St, New York, NY', finalOwnerId);
        console.log('Created Salon:', salonId);
    } else {
        console.log('Salon already exists:', existingSalon.id);
        finalSalonId = existingSalon.id;
    }

    // 3. Create Services
    const services = [
        { name: 'Haircut', price: 50.00, duration: 60, category: 'Hair' },
        { name: 'Manicure', price: 35.00, duration: 45, category: 'Nails' },
        { name: 'Full Body Massage', price: 90.00, duration: 90, category: 'Spa' }
    ];

    const insertService = db.prepare(`
    INSERT INTO services (id, salon_id, name, price, duration_minutes, category, created_at, currency)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'), 'USD')
  `);

    // Clear existing services to avoid duplicates for seed (optional, but good for demo)
    // db.prepare('DELETE FROM services WHERE salon_id = ?').run(finalSalonId);

    services.forEach(s => {
        const existing = db.prepare('SELECT * FROM services WHERE salon_id = ? AND name = ?').get(finalSalonId, s.name);
        if (!existing) {
            insertService.run(uuidv4(), finalSalonId, s.name, s.price, s.duration, s.category);
            console.log(`Created Service: ${s.name}`);
        } else {
            console.log(`Service exists: ${s.name}`);
        }
    });

    // 4. Create Staff (another User)
    const staffId = uuidv4();
    const staffEmail = 'staff@example.com';
    const existingStaff = db.prepare('SELECT * FROM users WHERE email = ?').get(staffEmail);

    if (!existingStaff) {
        db.prepare(`
      INSERT INTO users (id, email, password_hash, full_name, role, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).run(staffId, staffEmail, 'hashed_password_placeholder', 'Sarah Stylist', 'staff');
        console.log('Created Staff:', staffId);
    } else {
        console.log('Staff already exists');
    }

    console.log('Seeding complete.');
}

try {
    seed();
} catch (err) {
    console.error('Seeding failed:', err);
} finally {
    db.close();
}
