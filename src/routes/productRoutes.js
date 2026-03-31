const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM products');
        // Importante: Devolvemos JSON puro para el fetch
        res.json(result.rows);
    } catch (err) {
        console.error("Error API:", err);
        res.status(500).json({ error: "Error al obtener productos" });
    }
});

module.exports = router;