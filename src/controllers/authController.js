const pool = require('../config/db');
const bcrypt = require('bcryptjs');

const register = async (req, res) => {
    const { username, email, password } = req.body;

    // Validación básica de datos
    if (!username || !email || !password) {
        return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    try {
        // 1. Hashear la contraseña (seguridad)
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // 2. Insertar en la base de datos
        const query = 'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email';
        const values = [username, email, passwordHash];
        
        const result = await pool.query(query, values);

        // 3. Responder con éxito (201 Created)
        res.status(201).json({
            message: "Usuario registrado con éxito",
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        if (error.code === '23505') { // Error de duplicado en Postgres
            return res.status(400).json({ error: "El email o usuario ya existe" });
        }
        res.status(500).json({ error: "Error al registrar el usuario" });
    }
};

const jwt = require('jsonwebtoken'); // Importante instalar: npm i jsonwebtoken

const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Email y contraseña requeridos" });
    }

    try {
        // 1. Buscar el usuario por email
        const userQuery = 'SELECT * FROM users WHERE email = $1';
        const result = await pool.query(userQuery, [email]);

        if (result.rows.length === 0) {
            return res.status(401).json({ error: "Credenciales inválidas" }); // 401 Unauthorized
        }

        const user = result.rows[0];

        // 2. Verificar la contraseña con bcrypt
        const validPassword = await bcrypt.compare(password, user.password_hash);
        
        if (!validPassword) {
            return res.status(401).json({ error: "Credenciales inválidas" });
        }

        // 3. Generar el JWT
        // El payload contiene el id del usuario para identificarlo después
        const token = jwt.sign(
            { user_id: user.id }, 
            process.env.JWT_SECRET, 
            { expiresIn: '2h' } // El token expira en 2 horas
        );

        // 4. Enviar respuesta exitosa con el token
        res.status(200).json({
            message: "Login exitoso",
            token: token // Este es el token que el frontend guardará en localStorage [cite: 19, 22]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error en el servidor durante el login" });
    }
};

// No olvides exportar ambas funciones
module.exports = { register, login };