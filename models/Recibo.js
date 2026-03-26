const { query } = require('../config/db');

class Recibo {
    static async findByUnidad(unidadId) {
        const result = await query('SELECT * FROM recibos WHERE unidad_id = $1 ORDER BY mes DESC', [unidadId]);
        return result.rows;
    }

    static async create(unidadId, mes, monto_total, alicuota_calculada) {
        const result = await query(
            'INSERT INTO recibos (unidad_id, mes, monto_total, alicuota_calculada) VALUES ($1, $2, $3, $4) RETURNING id',
            [unidadId, mes, monto_total, alicuota_calculada]
        );
        return result.rows[0].id;
    }

    static async updateEstado(id, estado) {
        await query('UPDATE recibos SET estado = $1 WHERE id = $2', [estado, id]);
    }

    static async findByCondominioAndMes(condominioId, mes) {
        const result = await query(`
            SELECT r.*, u.numero, u.propietario 
            FROM recibos r 
            JOIN unidades u ON r.unidad_id = u.id 
            WHERE u.condominio_id = $1 AND r.mes = $2
        `, [condominioId, mes]);
        return result.rows;
    }
}

module.exports = Recibo;
