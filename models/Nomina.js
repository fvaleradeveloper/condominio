const { query } = require('../config/db');

class Nomina {
    static async findByPersonal(personalId) {
        const result = await query('SELECT * FROM nominas WHERE personal_id = $1 ORDER BY mes DESC', [personalId]);
        return result.rows;
    }

    static async create(personalId, mes, data) {
        const { 
            sueldo_base, bonos, horas_extras, prestamos_deducidos, descuentos, 
            monto_neto, fecha_pago, essalud_monto, afp_monto, onp_monto, asignacion_familiar_monto,
            gratificacion_monto, cts_monto, bono_extraordinario_monto
        } = data;

        const result = await query(`
            INSERT INTO nominas (
                personal_id, mes, sueldo_base, bonos, horas_extras, 
                prestamos_deducidos, descuentos, monto_neto, fecha_pago,
                essalud_monto, afp_monto, onp_monto, asignacion_familiar_monto,
                gratificacion_monto, cts_monto, bono_extraordinario_monto
            ) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
            RETURNING id
        `, [
            personalId, mes, sueldo_base, bonos, horas_extras, 
            prestamos_deducidos, descuentos, monto_neto, fecha_pago,
            essalud_monto, afp_monto, onp_monto, asignacion_familiar_monto,
            gratificacion_monto || 0, cts_monto || 0, bono_extraordinario_monto || 0
        ]);
        
        // AMORTIZATION LOGIC: Deduct from pending loans
        if (prestamos_deducidos > 0) {
            const resultLoans = await query("SELECT * FROM prestamos WHERE personal_id = $1 AND estado = 'pendiente' ORDER BY fecha ASC", [personalId]);
            const pendingLoans = resultLoans.rows;

            let remainingDeduction = prestamos_deducidos;
            for (const loan of pendingLoans) {
                if (remainingDeduction <= 0) break;

                const deductionForThisLoan = Math.min(loan.saldo_pendiente, remainingDeduction);
                const newBalance = loan.saldo_pendiente - deductionForThisLoan;
                const newStatus = newBalance <= 0 ? 'pagado' : 'pendiente';

                await query("UPDATE prestamos SET saldo_pendiente = $1, estado = $2 WHERE id = $3", [newBalance, newStatus, loan.id]);

                remainingDeduction -= deductionForThisLoan;
            }
        }
        
        return result.rows[0].id;
    }

    static async findByCondominioAndMes(condominioId, mes) {
        const result = await query(`
            SELECT n.*, p.nombre, p.cargo 
            FROM nominas n 
            JOIN personal p ON n.personal_id = p.id 
            WHERE p.condominio_id = $1 AND n.mes = $2
        `, [condominioId, mes]);
        return result.rows;
    }
}

module.exports = Nomina;
