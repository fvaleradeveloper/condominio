const { initDatabase, saveDatabase, getDb } = require('./config/db');

(async () => {
    try {
        await initDatabase();
        const db = getDb();
        
        console.log('Migrating database for loan balance...');
        
        // Add 'saldo_pendiente' column to 'prestamos' table
        try {
            db.exec("ALTER TABLE prestamos ADD COLUMN saldo_pendiente REAL");
            // Set saldo_pendiente = monto for existing records
            db.exec("UPDATE prestamos SET saldo_pendiente = monto WHERE saldo_pendiente IS NULL");
            console.log("Column 'saldo_pendiente' added and initialized.");
        } catch (e) {
            if (e.message.includes('duplicate column name')) {
                console.log("Column 'saldo_pendiente' already exists.");
            } else {
                console.error("Error adding 'saldo_pendiente':", e.message);
            }
        }
        
        saveDatabase();
        console.log('Migration completed.');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
})();
