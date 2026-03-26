const { query } = require('../config/db');

class Prestamo {
    static async findByPersonal(personalId) {
        const result = await query('SELECT * FROM prestamos WHERE personal_id = $1 ORDER BY fecha DESC', [personalId]);
        return result.rows;
    }

    static async create(personalId, monto, fecha, motivo, condominioId) {
        // Insert loan with saldo_pendiente equal to original amount
        await query(
            'INSERT INTO prestamos (personal_id, monto, fecha, motivo, saldo_pendiente) VALUES ($1, $2, $3, $4, $5)',
            [personalId, monto, fecha, motivo, monto]
        );

        // Also register as a Gasto (Egreso) automatically
        const Gasto = require('./Gasto');
        await Gasto.create(condominioId, `Préstamo a Personal: ${motivo || 'Sin motivo'}`, monto, fecha, 'personal', 'egreso');
    }

    static async updateEstado(id, estado) {
        await query('UPDATE prestamos SET estado = $1 WHERE id = $2', [estado, id]);
    }
}

module.exports = Prestamo;
