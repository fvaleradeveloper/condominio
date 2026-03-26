require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const { initDatabase } = require('./config/db');

(async () => {
    try {
        await initDatabase();
        console.log('Base de datos Postgres lista');
    } catch (err) {
        console.error('Error inicializando BD:', err);
        // En Vercel no queremos matar el proceso si falla la conexión inicial, 
        // pero registramos el error.
    }

    const app = express();
    app.use(session({
        secret: process.env.SESSION_SECRET || 'secret',
        resave: false,
        saveUninitialized: false,
        cookie: { 
            maxAge: 30 * 24 * 60 * 60 * 1000,
            secure: process.env.NODE_ENV === 'production' // Solo HTTPS en producción
        }
    }));
    app.use(express.urlencoded({ extended: true }));
    app.use(express.json());
    app.use(express.static(path.join(__dirname, 'public')));
    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, 'views'));

    app.use((req, res, next) => {
        res.locals.user = req.session.user || null;
        res.locals.currentPath = req.path;
        next();
    });

    const { verificarSuscripcion } = require('./middlewares/auth');
    const authRoutes = require('./routes/auth');
    const condominioRoutes = require('./routes/condominio');
    const Feedback = require('./models/Feedback');
    
    app.use('/', authRoutes);
    app.use('/condominio', verificarSuscripcion, condominioRoutes);

    app.post('/feedback', async (req, res) => {
        if (!req.session.user) return res.status(401).send('Unauthorized');
        const { pantalla, comentario } = req.body;
        
        try {
            await Feedback.create(req.session.user.id, pantalla, comentario);
        } catch (error) {
            console.error('Error guardando feedback:', error);
        }
        
        // En Vercel (Serverless), escribir a archivos locales no es persistente.
        // Se recomienda usar Vercel Blob o simplemente dejarlo en la base de datos Postgres.
        
        res.redirect(req.get('referer') || '/dashboard');
    });

    app.get('/', (req, res) => {
        if (!req.session.user) return res.redirect('/login');
        res.redirect('/dashboard');
    });

    app.get('/dashboard', verificarSuscripcion, async (req, res) => {
        try {
            const Condominio = require('./models/Condominio');
            const condominios = await Condominio.findByUser(req.session.user.id);
            res.render('dashboard', { condominios });
        } catch (error) {
            console.error(error);
            res.render('dashboard', { condominios: [], error: 'Error cargando condominios' });
        }
    });

    app.use((req, res) => {
        res.status(404).send('Página no encontrada');
    });

    // Para despliegue local o en otros entornos
    if (process.env.NODE_ENV !== 'production') {
        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`Servidor corriendo en http://localhost:${PORT}`);
        });
    }

    // Exportar para Vercel
    module.exports = app;
})().catch(console.error);
