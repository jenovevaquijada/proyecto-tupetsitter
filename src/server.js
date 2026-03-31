require('dotenv').config();
const express = require('express');
const { engine } = require('express-handlebars');
const path = require('path');
const fileUpload = require('express-fileupload');
const publicPath = path.resolve(__dirname, '..', 'public');

console.log("DB_USER:", process.env.DB_USER);

// Importar Controladores
const { register, login } = require('./controllers/authController');
const { getProducts } = require('./controllers/productController');
const { addToCart, getCart, deleteFromCart } = require('./controllers/cartController');
const { uploadFile } = require('./controllers/uploadController');

const productRoutes = require('./routes/productRoutes');

// Importar Middlewares
const { verifyToken } = require('./middlewares/authMiddleware');

const app = express();

// --- CONFIGURACIÓN DE HANDLEBARS ---
app.set('views', path.join(__dirname, 'views'));
app.engine('.hbs', engine({
    extname: '.hbs',
    defaultLayout: 'main',
    layoutsDir: path.join(app.get('views'), 'layouts')
}));
app.set('view engine', '.hbs');

// --- MIDDLEWARES GLOBALES ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload({
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB máximo
    abortOnLimit: true
}));

// Servir archivos estáticos (CSS, Imágenes, JS del Frontend)
app.use(express.static(publicPath));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// --- RUTAS DE NAVEGACIÓN (VISTAS) ---
app.get('/', (req, res) => res.render('inicio'));
app.get('/nosotros', (req, res) => res.render('nosotros'));
app.get('/servicios', (req, res) => res.render('servicios'));
app.get('/contacto', (req, res) => res.render('contacto'));
app.get('/tienda', (req, res) => res.render('tienda'));
app.get('/carrito', (req, res) => res.render('carrito'));
app.get('/login', (req, res) => res.render('login'));
app.get('/registro', (req, res) => res.render('registro'));
app.get('/subir', (req, res) => res.render('upload')); 
app.get('/blog', (req, res) => res.render('blog')); 

// --- API ENDPOINTS (LÓGICA) ---

// Autenticación
app.post('/api/auth/register', register);
app.post('/api/auth/login', login);

// Productos (Protegida)
app.use('/api/products', productRoutes);

// Carrito (Protegidas)
app.get('/api/cart', verifyToken, getCart);
app.post('/api/cart', verifyToken, addToCart);
app.delete('/api/cart/:productId', verifyToken, deleteFromCart);

// Subida de archivos (Protegida)
app.post('/api/upload', verifyToken, uploadFile);

console.log("🔍 Buscando archivos estáticos en:", publicPath);

// Ruta para ver todos los artículos del Blog
app.get('/blog', async (req, res) => {
    try {
        // Consultamos todos los posts de la tabla que creamos
        const query = 'SELECT id, titulo, resumen, imagen_url, categoria, TO_CHAR(fecha_creacion, \'DD Mon, YYYY\') as fecha FROM posts ORDER BY fecha_creacion DESC';
        const result = await pool.query(query);

        // Renderizamos la vista 'blog.hbs' pasando los resultados
        res.render('blog', { 
            posts: result.rows,
            title: 'Blog de Huellitas - Tu Petsitter' 
        });
    } catch (error) {
        console.error("Error al obtener los posts:", error);
        res.status(500).send("Ocurrió un error al cargar el blog");
    }
});

// Ruta para ver un artículo específico (Detalle)
app.get('/blog/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const query = 'SELECT *, TO_CHAR(fecha_creacion, \'DD Mon, YYYY\') as fecha FROM posts WHERE id = $1';
        const result = await pool.query(query, [id]);

        if (result.rows.length === 0) {
            return res.status(404).send("Artículo no encontrado");
        }

        res.render('post-detalle', { post: result.rows[0] });
    } catch (error) {
        console.error("Error al obtener el detalle del post:", error);
        res.status(500).send("Error al cargar el artículo");
    }
});

// 1. Mostrar el formulario de admin
app.get('/admin/nuevo-post', (req, res) => {
    // Aquí podrías validar si el usuario es admin antes de renderizar
    res.render('admin-blog');
});

// 2. Procesar el formulario (POST)
app.post('/admin/nuevo-post', async (req, res) => {
    try {
        const { titulo, resumen, contenido, imagen_url, categoria } = req.body;
        
        const query = `
            INSERT INTO posts (titulo, resumen, contenido, imagen_url, categoria) 
            VALUES ($1, $2, $3, $4, $5) RETURNING id
        `;
        const values = [titulo, resumen, contenido, imagen_url, categoria];
        
        await pool.query(query, values);
        
        // Si todo sale bien, volvemos al blog para ver el resultado
        res.redirect('/blog?success=true');
    } catch (error) {
        console.error("Error al publicar:", error);
        res.status(500).send("Error al guardar el artículo");
    }
});

// 1. Mostrar el formulario de carga de productos
app.get('/admin/nuevo-producto', (req, res) => {
    res.render('admin-tienda');
});

// 2. Procesar la carga del producto (POST)
app.post('/admin/nuevo-producto', async (req, res) => {
    try {
        const { nombre, precio, stock, imagen_url, categoria, descripcion } = req.body;
        
        const query = `
            INSERT INTO productos (nombre, precio, stock, imagen_url, categoria, descripcion) 
            VALUES ($1, $2, $3, $4, $5, $6)
        `;
        const values = [nombre, precio, stock, imagen_url, categoria, descripcion];
        
        await pool.query(query, values);
        
        // Al terminar, nos vamos directo a la tienda para ver el nuevo producto
        res.redirect('/tienda?newProduct=true');
    } catch (error) {
        console.error("Error al cargar producto:", error);
        res.status(500).send("No pudimos guardar el producto. Revisa los datos.");
    }
});

// Usamos una sesión simple para saber si el admin está logueado
const session = require('express-session');

app.use(session({
    secret: 'mi-clave-ultra-secreta-petsitter',
    resave: false,
    saveUninitialized: true
}));

// Ruta para ver el login
app.get('/admin-login', (req, res) => {
    res.render('admin-login');
});

// Lógica de validación
app.post('/admin-login', (req, res) => {
    const { user, pass } = req.body;

    // AQUÍ defines tu usuario y clave (Cámbialas por seguridad)
    if (user === 'admin_petsitter' && pass === 'Mascotas2026!') {
        req.session.isAdmin = true;
        res.redirect('/admin-dashboard');
    } else {
        res.send('Acceso denegado. Credenciales incorrectas.');
    }
});

// EL MIDDLEWARE: Esta función protege las rutas
function isAdmin(req, res, next) {
    if (req.session.isAdmin) {
        return next();
    }
    res.redirect('/admin-login');
}

// Ahora aplicamos 'isAdmin' a tus rutas de gestión
app.get('/admin-dashboard', isAdmin, (req, res) => {
    res.render('admin-dashboard'); // Una página con botones al Blog y Tienda
});

app.get('/admin/nuevo-post', isAdmin, (req, res) => res.render('admin-blog'));
app.get('/admin/nuevo-producto', isAdmin, (req, res) => res.render('admin-tienda'));

// --- INICIO DEL SERVIDOR ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});

