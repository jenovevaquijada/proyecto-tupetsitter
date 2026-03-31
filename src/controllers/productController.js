const pool = require('../config/db'); 

const getProducts = async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM products');
        // Enviamos los datos directamente como JSON
        res.json(result.rows);
    } catch (error) {
        console.error("❌ Error en el controlador:", error.message);
        res.status(500).json({ error: "Error al cargar los productos" });
    }
};

module.exports = { getProducts };

