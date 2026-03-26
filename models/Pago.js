const { query } = require('../config/db');

class Pago {
    static async findByRecibo(reciboId) {
        const result = await query('SELECT * FROM pagos WHERE recibo_id = $1 ORDER BY fecha_pago DESC', [reciboId]);
        return result.rows;
    }

    static async create(reciboId, monto, fecha_pago, metodo_pago, referencia) {
        await query(
            'INSERT INTO pagos (recibo_id, monto, fecha_pago, metodo_pago, referencia) VALUES ($1, $2, $3, $4, $5)',
            [reciboId, monto, fecha_pago, metodo_pago, referencia]
        );
        
        // Mark receipt as paid if full amount reached (simplified)
        await query("UPDATE recibos SET estado = 'pagado' WHERE id = $1", [reciboId]);
    }

    static async getIngresosIntervalo(condominioId, fechaInicio, fechaFin) {
        const result = await query(`
            SELECT p.*, r.mes, u.numero 
            FROM pagos p 
            JOIN recibos r ON p.recibo_id = r.id 
            JOIN unidades u ON r.unidad_id = u.id 
            WHERE u.condominio_id = $1 AND p.fecha_pago BETWEEN $2 AND $3
        `, [condominioId, fechaInicio, fechaFin]);
        return result.rows;
    }
}

module.exports = Pago;
