const { query } = require('../config/db');

class Gasto {
    static async findByCondominio(condominioId) {
        const result = await query('SELECT * FROM gastos WHERE condominio_id = $1 ORDER BY fecha DESC', [condominioId]);
        return result.rows;
    }

    static async create(condominioId, descripcion, monto, fecha, categoria, tipo = 'egreso', tipo_comprobante = 'Boleta', serie_correlativo = null, igv_monto = 0) {
        const result = await query(
            'INSERT INTO gastos (condominio_id, descripcion, monto, fecha, categoria, tipo, tipo_comprobante, serie_correlativo, igv_monto) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id',
            [condominioId, descripcion, monto, fecha, categoria, tipo, tipo_comprobante, serie_correlativo, igv_monto]
        );
        return result.rows[0].id;
    }

    static async findById(id) {
        const result = await query('SELECT * FROM gastos WHERE id = $1', [id]);
        return result.rows[0] || null;
    }

    static async update(id, data) {
        const { descripcion, monto, fecha, categoria, estado, tipo, tipo_comprobante, serie_correlativo, igv_monto } = data;
        await query(
            `UPDATE gastos 
            SET descripcion = $1, monto = $2, fecha = $3, categoria = $4, estado = $5, tipo = $6, 
                tipo_comprobante = $7, serie_correlativo = $8, igv_monto = $9
            WHERE id = $10`,
            [descripcion, monto, fecha, categoria, estado, tipo, tipo_comprobante, serie_correlativo, igv_monto, id]
        );
    }

    static async delete(id) {
        await query('DELETE FROM gastos WHERE id = $1', [id]);
    }

    static async getGastosIntervalo(condominioId, fechaInicio, fechaFin) {
        const result = await query(
            'SELECT * FROM gastos WHERE condominio_id = $1 AND fecha BETWEEN $2 AND $3 ORDER BY fecha DESC',
            [condominioId, fechaInicio, fechaFin]
        );
        return result.rows;
    }
}

module.exports = Gasto;
