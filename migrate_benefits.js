const { initDatabase, saveDatabase, getDb } = require('./config/db');

(async () => {
    try {
        await initDatabase();
        const db = getDb();
        
        console.log('Migrating database for optional Peru benefits...');
        
        // 1. Nominas Table Updates
        const nominasCols = [
            "gratificacion_monto REAL DEFAULT 0",
            "cts_monto REAL DEFAULT 0",
            "bono_extraordinario_monto REAL DEFAULT 0" // 9% de la gratificación en Perú
        ];
        for (const col of nominasCols) {
            try { db.exec(`ALTER TABLE nominas ADD COLUMN ${col}`); } catch(e){}
        }
        
        saveDatabase();
        console.log('Migration for Peru benefits completed.');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
})();
