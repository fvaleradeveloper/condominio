const { query } = require('../config/db');

class Permiso {
    static async findByPersonal(personalId) {
        const result = await query('SELECT * FROM permisos WHERE personal_id = $1 ORDER BY fecha_inicio DESC', [personalId]);
        return result.rows;
    }

    static async create(personalId, data) {
        const { fecha_inicio, fecha_fin, motivo, tipo } = data;
        await query(
            'INSERT INTO permisos (personal_id, fecha_inicio, fecha_fin, motivo, tipo) VALUES ($1, $2, $3, $4, $5)',
            [personalId, fecha_inicio, fecha_fin, motivo, tipo]
        );
    }
}

module.exports = Permiso;
