const { getDb } = require('./db');
const fs = require('fs');
const path = require('path');

function initDb() {
    const db = getDb();
    const sqlPath = path.join(__dirname, '../database.sql');
    if (fs.existsSync(sqlPath)) {
        const sql = fs.readFileSync(sqlPath, 'utf8');
        db.exec(sql);
    } else {
        console.warn('database.sql not found, skipping initialization');
    }
}

module.exports = initDb;
