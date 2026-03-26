const User = require('../models/User');

function verificarSuscripcion(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    const user = User.findById(req.session.user.id);
    if (!user) {
        req.session.destroy();
        return res.redirect('/login');
    }
    if (user.username === 'admin') {
        return next();
    }
    if (!user.suscripcion_activa) {
        req.session.destroy();
        return res.redirect('/login?error=suscripcion');
    }
    if (user.ultimo_pago) {
        const hoy = new Date();
        const ultimoPago = new Date(user.ultimo_pago);
        const diffDays = Math.floor((hoy - ultimoPago) / (1000 * 60 * 60 * 24));
        if (diffDays > parseInt(process.env.DIAS_GRACIA || 3)) {
            User.deactivateSubscription(user.id);
            req.session.destroy();
            return res.redirect('/login?error=suscripcion');
        }
    } else {
        User.deactivateSubscription(user.id);
        req.session.destroy();
        return res.redirect('/login?error=suscripcion');
    }
    next();
}

module.exports = { verificarSuscripcion };
