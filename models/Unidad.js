const { query } = require('../config/db');

class Unidad {
    static async findByCondominio(condominioId) {
        const result = await query('SELECT * FROM unidades WHERE condominio_id = $1 ORDER BY numero ASC', [condominioId]);
        return result.rows;
    }

    static async create(condominioId, numero, propietario, alicuota) {
        const result = await query(
            'INSERT INTO unidades (condominio_id, numero, propietario, alicuota) VALUES ($1, $2, $3, $4) RETURNING id',
            [condominioId, numero, propietario, alicuota]
        );
        return result.rows[0].id;
    }

    static async findById(id) {
        const result = await query('SELECT * FROM unidades WHERE id = $1', [id]);
        return result.rows[0] || null;
    }

    static async update(id, numero, propietario, alicuota) {
        await query(
            'UPDATE unidades SET numero = $1, propietario = $2, alicuota = $3 WHERE id = $4',
            [numero, propietario, alicuota, id]
        );
    }

    static async delete(id) {
        await query('DELETE FROM unidades WHERE id = $1', [id]);
    }
}

module.exports = Unidad;
