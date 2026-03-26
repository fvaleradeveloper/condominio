const { query } = require('../config/db');

class Personal {
    static async findByCondominio(condominioId) {
        const result = await query('SELECT * FROM personal WHERE condominio_id = $1 ORDER BY nombre ASC', [condominioId]);
        return result.rows;
    }

    static async create(condominioId, nombre, cargo, telefono, salario, fecha_ingreso, asignacion_familiar = 0, regimen_pensionario = 'ONP', afp_nombre = null, cuspp = null) {
        const result = await query(
            'INSERT INTO personal (condominio_id, nombre, cargo, telefono, salario, fecha_ingreso, asignacion_familiar, regimen_pensionario, afp_nombre, cuspp) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id',
            [condominioId, nombre, cargo, telefono, salario, fecha_ingreso, asignacion_familiar, regimen_pensionario, afp_nombre, cuspp]
        );
        return result.rows[0].id;
    }

    static async findById(id) {
        const result = await query('SELECT * FROM personal WHERE id = $1', [id]);
        return result.rows[0] || null;
    }

    static async update(id, data) {
        const { nombre, cargo, telefono, salario, fecha_ingreso, asignacion_familiar, regimen_pensionario, afp_nombre, cuspp } = data;
        await query(
            `UPDATE personal 
             SET nombre = $1, cargo = $2, telefono = $3, salario = $4, fecha_ingreso = $5, 
                 asignacion_familiar = $6, regimen_pensionario = $7, afp_nombre = $8, cuspp = $9 
             WHERE id = $10`,
            [nombre, cargo, telefono, salario, fecha_ingreso, asignacion_familiar, regimen_pensionario, afp_nombre, cuspp, id]
        );
    }

    static async delete(id) {
        await query('DELETE FROM personal WHERE id = $1', [id]);
    }
}

module.exports = Personal;
