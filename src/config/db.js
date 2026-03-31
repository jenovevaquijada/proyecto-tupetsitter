require('dotenv').config(); // <-- Esto DEBE estar aquí arriba
const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME, // Aquí ahora leerá "tupetsitter_db"
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
});

// Mensaje de control para la terminal
pool.query('SELECT current_database()', (err, res) => {
    if (err) {
        console.error('❌ Error de conexión:', err.message);
    } else {
        console.log('✅ Conectado a la base de datos:', res.rows[0].current_database);
    }
});

module.exports = pool;