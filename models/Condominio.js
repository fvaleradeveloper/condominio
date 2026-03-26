const { query } = require('../config/db');

class Condominio {
    static async findByUser(userId) {
        const result = await query('SELECT * FROM condominios WHERE user_id = $1', [userId]);
        return result.rows;
    }

    static async findById(id) {
        const result = await query('SELECT * FROM condominios WHERE id = $1', [id]);
        return result.rows[0] || null;
    }

    static async create(nombre, direccion, rif, userId) {
        const result = await query(
            'INSERT INTO condominios (nombre, direccion, rif, user_id) VALUES ($1, $2, $3, $4) RETURNING id',
            [nombre, direccion, rif, userId]
        );
        return result.rows[0].id;
    }

    static async getAll() {
        const result = await query('SELECT * FROM condominios ORDER BY id DESC');
        return result.rows;
    }

    static async updateRegional(id, data) {
        const { formato_fecha, formato_hora, simbolo_moneda, ubicacion, logo_url, fondo_reserva_porcentaje } = data;
        await query(
            'UPDATE condominios SET formato_fecha = $1, formato_hora = $2, simbolo_moneda = $3, ubicacion = $4, logo_url = $5, fondo_reserva_porcentaje = $6 WHERE id = $7',
            [formato_fecha, formato_hora, simbolo_moneda, ubicacion, logo_url, fondo_reserva_porcentaje, id]
        );
    }
}

module.exports = Condominio;
