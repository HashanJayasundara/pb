const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '..', 'pos_db.sqlite');
const db = new Database(dbPath);

try {
    let output = '';
    const users = db.prepare('SELECT * FROM users').all();
    output += '--- Users ---\n';
    if (users.length === 0) {
        output += 'No users found.\n';
    } else {
        output += JSON.stringify(users, null, 2) + '\n';
    }

    const salons = db.prepare('SELECT * FROM salons').all();
    output += '\n--- Salons ---\n';
    if (salons.length === 0) {
        output += 'No salons found.\n';
    } else {
        output += JSON.stringify(salons, null, 2) + '\n';
    }

    fs.writeFileSync('db_view.txt', output);
    console.log('Database view written to db_view.txt');
} catch (error) {
    const err = 'Error reading database: ' + error.message;
    console.error(err);
    fs.writeFileSync('db_view_error.txt', err);
} finally {
    db.close();
}
