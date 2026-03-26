const express = require('express');
const router = express.Router();
const Condominio = require('../models/Condominio');
const Unidad = require('../models/Unidad');
const Gasto = require('../models/Gasto');
const Personal = require('../models/Personal');
const Asistencia = require('../models/Asistencia');
const Prestamo = require('../models/Prestamo');
const Permiso = require('../models/Permiso');
const Recibo = require('../models/Recibo');
const Pago = require('../models/Pago');
const Nomina = require('../models/Nomina');

router.get('/nuevo', (req, res) => {
    res.render('condominio/create');
});

router.post('/nuevo', async (req, res) => {
    const { nombre, direccion, rif } = req.body;
    await Condominio.create(nombre, direccion, rif, req.session.user.id);
    res.redirect('/dashboard');
});

router.get('/:id', async (req, res) => {
    try {
        const condominio = await Condominio.findById(req.params.id);
        if (!condominio || (condominio.user_id !== req.session.user.id && req.session.user.role !== 'admin')) {
            return res.status(403).send('Acceso denegado');
        }
        const unidades = await Unidad.findByCondominio(req.params.id);
        const gastos = await Gasto.findByCondominio(req.params.id);
        const personal = await Personal.findByCondominio(req.params.id);
        res.render('condominio/detail', { condominio, unidades, gastos, personal });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error');
    }
});

// --- CONFIGURACIÓN REGIONAL ---
router.get('/:id/configuracion', async (req, res) => {
    const condominio = await Condominio.findById(req.params.id);
    if (!condominio) {
        return res.status(404).send('Condominio no encontrado');
    }
    res.render('condominio/configuracion', { condominio });
});

router.post('/:id/configuracion', async (req, res) => {
    const { formato_fecha, formato_hora, simbolo_moneda, ubicacion, logo_url, fondo_reserva_porcentaje } = req.body;
    await Condominio.updateRegional(req.params.id, {
        formato_fecha,
        formato_hora,
        simbolo_moneda,
        ubicacion,
        logo_url,
        fondo_reserva_porcentaje: parseFloat(fondo_reserva_porcentaje || 0)
    });
    res.redirect(`/condominio/${req.params.id}`);
});

// --- UNIDADES ---
router.get('/:id/unidades/nuevo', (req, res) => {
    res.render('condominio/unidades_create', { condominio_id: req.params.id });
});

router.post('/:id/unidades/nuevo', async (req, res) => {
    const { numero, propietario, alicuota } = req.body;
    await Unidad.create(req.params.id, numero, propietario, parseFloat(alicuota));
    res.redirect(`/condominio/${req.params.id}`);
});

router.get('/:id/unidades/editar/:unidadId', async (req, res) => {
    const unidad = await Unidad.findById(req.params.unidadId);
    res.render('condominio/unidades_edit', { condominio_id: req.params.id, unidad });
});

router.post('/:id/unidades/editar/:unidadId', async (req, res) => {
    const { numero, propietario, alicuota } = req.body;
    await Unidad.update(req.params.unidadId, numero, propietario, parseFloat(alicuota));
    res.redirect(`/condominio/${req.params.id}`);
});

router.post('/:id/unidades/eliminar/:unidadId', async (req, res) => {
    await Unidad.delete(req.params.unidadId);
    res.redirect(`/condominio/${req.params.id}`);
});

// --- GASTOS ---
router.get('/:id/gastos/nuevo', (req, res) => {
    res.render('condominio/gastos_create', { condominio_id: req.params.id });
});

router.post('/:id/gastos/nuevo', async (req, res) => {
    const { descripcion, monto, fecha, categoria, tipo, tipo_comprobante, serie_correlativo, incluye_igv } = req.body;
    let finalMonto = parseFloat(monto);
    let igvMonto = 0;

    if (incluye_igv === '1') {
        igvMonto = finalMonto - (finalMonto / 1.18);
    } else if (tipo_comprobante === 'Factura') {
        igvMonto = finalMonto * 0.18;
        finalMonto += igvMonto;
    }

    await Gasto.create(req.params.id, descripcion, finalMonto, fecha, categoria, tipo, tipo_comprobante, serie_correlativo, igvMonto);
    res.redirect(`/condominio/${req.params.id}`);
});

router.get('/:id/gastos/editar/:gastoId', async (req, res) => {
    const gasto = await Gasto.findById(req.params.gastoId);
    res.render('condominio/gastos_edit', { condominio_id: req.params.id, gasto });
});

router.post('/:id/gastos/editar/:gastoId', async (req, res) => {
    const { descripcion, monto, fecha, categoria, estado } = req.body;
    await Gasto.update(req.params.gastoId, { descripcion, monto: parseFloat(monto), fecha, categoria, estado });
    res.redirect(`/condominio/${req.params.id}`);
});

router.post('/:id/gastos/eliminar/:gastoId', async (req, res) => {
    await Gasto.delete(req.params.gastoId);
    res.redirect(`/condominio/${req.params.id}`);
});

// --- PERSONAL ---
router.post('/:id/personal/nuevo', async (req, res) => {
    const { nombre, cargo, telefono, salario, fecha_ingreso, asignacion_familiar, regimen_pensionario, afp_nombre, cuspp } = req.body;
    await Personal.create(req.params.id, nombre, cargo, telefono, parseFloat(salario), fecha_ingreso, 
        parseInt(asignacion_familiar || 0), regimen_pensionario, afp_nombre, cuspp);
    res.redirect(`/condominio/${req.params.id}`);
});

router.get('/:id/personal/editar/:personalId', async (req, res) => {
    const p = await Personal.findById(req.params.personalId);
    res.render('condominio/personal_edit', { condominio_id: req.params.id, p });
});

router.post('/:id/personal/editar/:personalId', async (req, res) => {
    const { nombre, cargo, telefono, salario, fecha_ingreso, asignacion_familiar, regimen_pensionario, afp_nombre, cuspp } = req.body;
    await Personal.update(req.params.personalId, {
        nombre, cargo, telefono, salario: parseFloat(salario), fecha_ingreso,
        asignacion_familiar: parseInt(asignacion_familiar || 0),
        regimen_pensionario, afp_nombre, cuspp
    });
    res.redirect(`/condominio/${req.params.id}`);
});

// Control avanzado de personal
router.get('/:id/personal/gestionar/:personalId', async (req, res) => {
    const p = await Personal.findById(req.params.personalId);
    const asistencia = await Asistencia.findByPersonal(req.params.personalId);
    const prestamos = await Prestamo.findByPersonal(req.params.personalId);
    const permisos = await Permiso.findByPersonal(req.params.personalId);
    res.render('condominio/personal_detail', { condominio_id: req.params.id, p, asistencia, prestamos, permisos });
});

router.post('/:id/personal/asistencia/:personalId', async (req, res) => {
    const { fecha, estado, observacion } = req.body;
    await Asistencia.registrar(req.params.personalId, fecha, estado, observacion);
    res.redirect(`/condominio/${req.params.id}/personal/gestionar/${req.params.personalId}`);
});

router.post('/:id/personal/prestamo/:personalId', async (req, res) => {
    const { monto, fecha, motivo } = req.body;
    await Prestamo.create(req.params.personalId, parseFloat(monto), fecha, motivo, req.params.id);
    res.redirect(`/condominio/${req.params.id}/personal/gestionar/${req.params.personalId}`);
});

// --- REPORTES Y RECIBOS ---
router.get('/:id/reportes', async (req, res) => {
    const condominio = await Condominio.findById(req.params.id);
    const unidades = await Unidad.findByCondominio(req.params.id);
    res.render('condominio/reportes', { condominio, totalUnidades: unidades.length });
});

router.post('/:id/proyectar-cuota', async (req, res) => {
    const { mes, porcentaje_reserva, gastos_adicionales, descripcion_proyeccion } = req.body;
    const condominioId = req.params.id;
    const condominio = await Condominio.findById(condominioId);
    const unidades = await Unidad.findByCondominio(condominioId);
    const gastos = await Gasto.findByCondominio(condominioId);

    const egresosMes = gastos.filter(g => g.fecha.startsWith(mes) && g.tipo === 'egreso');
    const totalEgresosActuales = egresosMes.reduce((acc, g) => acc + g.monto, 0);
    const totalProyectado = totalEgresosActuales + parseFloat(gastos_adicionales || 0);
    const montoConReserva = totalProyectado * (1 + parseFloat(porcentaje_reserva || 0) / 100);
    const cuotaProyectada = montoConReserva / unidades.length;

    res.render('condominio/proyeccion_resultado', {
        condominio, mes, totalEgresosActuales,
        gastos_adicionales: parseFloat(gastos_adicionales || 0),
        descripcion_proyeccion, porcentaje_reserva, montoConReserva, cuotaProyectada,
        totalUnidades: unidades.length
    });
});

router.post('/:id/recibos/generar', async (req, res) => {
    const { mes, porcentaje_reserva } = req.body;
    const condominioId = req.params.id;
    const gastos = await Gasto.findByCondominio(condominioId);
    const unidades = await Unidad.findByCondominio(condominioId);
    
    if (unidades.length === 0) {
        return res.redirect(`/condominio/${condominioId}/reportes?error=no_units`);
    }

    const egresosMes = gastos.filter(g => g.fecha.startsWith(mes) && g.tipo === 'egreso');
    const totalEgresos = egresosMes.reduce((acc, g) => acc + g.monto, 0);
    const montoTotalConReserva = totalEgresos * (1 + parseFloat(porcentaje_reserva || 0) / 100);
    const cuotaMensual = montoTotalConReserva / unidades.length;
    
    for (const u of unidades) {
        await Recibo.create(u.id, mes, montoTotalConReserva, cuotaMensual);
    }
    
    res.redirect(`/condominio/${condominioId}/recibos/${mes}`);
});

router.get('/:id/recibos/:mes', async (req, res) => {
    const condominio = await Condominio.findById(req.params.id);
    const recibos = await Recibo.findByCondominioAndMes(req.params.id, req.params.mes);
    res.render('condominio/recibos_mes', { condominio, condominio_id: req.params.id, mes: req.params.mes, recibos });
});

router.post('/:id/pagos/registrar/:reciboId', async (req, res) => {
    const { monto, fecha, metodo, referencia, mes } = req.body;
    await Pago.create(req.params.reciboId, parseFloat(monto), fecha, metodo, referencia);
    res.redirect(`/condominio/${req.params.id}/recibos/${mes}`);
});

// --- NÓMINA (PERSONAL) ---
router.get('/:id/nomina/gestionar', async (req, res) => {
    const pAll = await Personal.findByCondominio(req.params.id);
    const personalConPrestamos = await Promise.all(pAll.map(async p => {
        const prestamos = await Prestamo.findByPersonal(p.id);
        const saldoPendienteTotal = prestamos
            .filter(pr => pr.estado === 'pendiente')
            .reduce((acc, pr) => acc + pr.saldo_pendiente, 0);
        return { ...p, saldoPendienteTotal };
    }));
    res.render('condominio/nomina_manage', { condominio_id: req.params.id, personal: personalConPrestamos });
});

router.post('/:id/nomina/generar', async (req, res) => {
    const { 
        personal_id, mes, bonos, horas_extras, prestamos_deducidos, descuentos, 
        fecha_pago, incluir_gratificacion, incluir_cts 
    } = req.body;
    
    const p = await Personal.findById(personal_id);
    const SMV = 1025;
    const asigFamiliarMonto = p.asignacion_familiar ? (SMV * 0.10) : 0;
    const sueldoBase = parseFloat(p.salario);
    const ingresosBrutosMensuales = sueldoBase + asigFamiliarMonto + parseFloat(bonos || 0) + parseFloat(horas_extras || 0);
    
    let gratificacionMonto = 0, bonoExtraordinario = 0, ctsMonto = 0;

    if (incluir_gratificacion === '1') {
        gratificacionMonto = sueldoBase + asigFamiliarMonto;
        bonoExtraordinario = gratificacionMonto * 0.09;
    }
    if (incluir_cts === '1') {
        ctsMonto = (sueldoBase + asigFamiliarMonto + (gratificacionMonto / 6)) / 2;
    }

    let afpMonto = 0, onpMonto = 0;
    if (p.regimen_pensionary === 'AFP') afpMonto = ingresosBrutosMensuales * 0.12;
    else onpMonto = ingresosBrutosMensuales * 0.13;
    
    const essaludMonto = ingresosBrutosMensuales * 0.09;
    const neto = ingresosBrutosMensuales + gratificacionMonto + bonoExtraordinario + ctsMonto 
                 - afpMonto - onpMonto - parseFloat(prestamos_deducidos || 0) - parseFloat(descuentos || 0);
    
    await Nomina.create(personal_id, mes, {
        sueldo_base: sueldoBase,
        bonos: parseFloat(bonos || 0),
        horas_extras: parseFloat(horas_extras || 0),
        prestamos_deducidos: parseFloat(prestamos_deducidos || 0),
        descuentos: parseFloat(descuentos || 0),
        monto_neto: neto,
        fecha_pago,
        essalud_monto: essaludMonto,
        afp_monto: afpMonto,
        onp_monto: onpMonto,
        asignacion_familiar_monto: asigFamiliarMonto,
        gratificacion_monto: gratificacionMonto,
        cts_monto: ctsMonto,
        bono_extraordinario_monto: bonoExtraordinario
    });

    await Gasto.create(req.params.id, `Pago Nómina ${mes}: ${p.nombre}`, neto, fecha_pago, 'personal', 'egreso');
    await Gasto.create(req.params.id, `Aporte EsSalud ${mes}: ${p.nombre}`, essaludMonto, fecha_pago, 'personal', 'egreso');

    res.redirect(`/condominio/${req.params.id}/nomina/ver/${mes}`);
});

router.get('/:id/nomina/ver/:mes', async (req, res) => {
    const nominas = await Nomina.findByCondominioAndMes(req.params.id, req.params.mes);
    res.render('condominio/nomina_mes', { condominio_id: req.params.id, mes: req.params.mes, nominas });
});

// --- BALANCE FINANCIERO ---
router.get('/:id/balance', async (req, res) => {
    const { inicio, fin } = req.query;
    const condominio = await Condominio.findById(req.params.id);
    
    let ingresos = [], egresos = [];
    
    if (inicio && fin) {
        const pagosRecibos = await Pago.getIngresosIntervalo(req.params.id, inicio, fin);
        const otrosMovimientos = await Gasto.getGastosIntervalo(req.params.id, inicio, fin);
        
        ingresos = [
            ...pagosRecibos.map(p => ({ fecha: p.fecha_pago, descripcion: `Pago Recibo ${p.numero} (${p.mes})`, monto: p.monto })),
            ...otrosMovimientos.filter(m => m.tipo === 'ingreso').map(m => ({ fecha: m.fecha, descripcion: m.descripcion, monto: m.monto }))
        ];
        egresos = otrosMovimientos.filter(m => m.tipo === 'egreso');
    }
    
    const totalIngresos = ingresos.reduce((acc, i) => acc + i.monto, 0);
    const totalEgresos = egresos.reduce((acc, e) => acc + e.monto, 0);
    
    res.render('condominio/balance', { 
        condominio, ingresos, egresos, totalIngresos, totalEgresos, inicio, fin
    });
});

module.exports = router;
