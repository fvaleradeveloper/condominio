const { query } = require('../config/db');

class Feedback {
    static async create(userId, pantalla, comentario) {
        await query(
            'INSERT INTO comentarios_sistema (user_id, pantalla, comentario) VALUES ($1, $2, $3)',
            [userId, pantalla, comentario]
        );
    }

    static async getAll() {
        const result = await query(`
            SELECT c.*, u.username 
            FROM comentarios_sistema c 
            JOIN usuarios u ON c.user_id = u.id 
            ORDER BY c.fecha DESC
        `);
        return result.rows;
    }
}

module.exports = Feedback;
