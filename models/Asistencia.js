const { query } = require('../config/db');

class Asistencia {
    static async findByPersonal(personalId) {
        const result = await query('SELECT * FROM asistencia WHERE personal_id = $1 ORDER BY fecha DESC', [personalId]);
        return result.rows;
    }

    static async registrar(personalId, fecha, estado, observacion) {
        await query(
            'INSERT INTO asistencia (personal_id, fecha, estado, observacion) VALUES ($1, $2, $3, $4)',
            [personalId, fecha, estado, observacion]
        );
    }
}

module.exports = Asistencia;
