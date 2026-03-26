const { query } = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
    static async findByUsername(username) {
        const result = await query('SELECT * FROM usuarios WHERE username = $1', [username]);
        return result.rows[0] || null;
    }

    static async findById(id) {
        const result = await query('SELECT * FROM usuarios WHERE id = $1', [id]);
        return result.rows[0] || null;
    }

    static async create(username, email, password) {
        const hash = bcrypt.hashSync(password, 10);
        const result = await query(
            'INSERT INTO usuarios (username, email, password_hash, suscripcion_activa, ultimo_pago) VALUES ($1, $2, $3, TRUE, CURRENT_DATE) RETURNING id',
            [username, email, hash]
        );
        return result.rows[0].id;
    }

    static async updateTheme(userId, theme) {
        await query('UPDATE usuarios SET theme = $1 WHERE id = $2', [theme, userId]);
    }

    static async deactivateSubscription(userId) {
        await query('UPDATE usuarios SET suscripcion_activa = FALSE WHERE id = $1', [userId]);
    }

    static async getAll() {
        const result = await query('SELECT * FROM usuarios WHERE username != $1 ORDER BY id DESC', ['admin']);
        return result.rows;
    }
}

module.exports = User;
