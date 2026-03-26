const { sql } = require('@vercel/postgres');
require('dotenv').config();

// En Postgres, no necesitamos inicializar manualmente como con sql.js
// Vercel inyecta automáticamente las variables de entorno necesarias

async function query(text, params) {
    try {
        const result = await sql.query(text, params);
        return result;
    } catch (error) {
        console.error('Error en la consulta Postgres:', error);
        throw error;
    }
}

// Mantenemos estas funciones por compatibilidad con el código anterior,
// aunque su lógica interna cambie radicalmente.
async function initDatabase() {
    console.log('Postgres listo para usar (Vercel SDK)');
    return true;
}

// En Postgres no es necesario guardar manualmente (persistence real)
function saveDatabase() {
    return; 
}

// No lanzamos error si db no está "inicializado" porque sql.query es directo
function getDb() {
    return sql;
}

module.exports = { initDatabase, saveDatabase, getDb, query };
