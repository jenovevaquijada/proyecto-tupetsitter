const pool = require('../config/db');

const addToCart = async (req, res) => {
    const { productId, quantity } = req.body;
    const userId = req.user.user_id; // Extraído del token por el middleware [cite: 82]

    try {
        // Intentamos insertar. Si ya existe (ON CONFLICT), sumamos la cantidad.
        const query = `
            INSERT INTO cart_items (user_id, product_id, quantity)
            VALUES ($1, $2, $3)
            ON CONFLICT (user_id, product_id) 
            DO UPDATE SET quantity = cart_items.quantity + $3
            RETURNING *;
        `;
        const result = await pool.query(query, [userId, productId, quantity || 1]);
        
        res.status(201).json({ message: "Producto añadido al carrito", item: result.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al añadir al carrito" });
    }
};

const getCart = async (req, res) => {
    const userId = req.user.user_id;

    try {
        // Hacemos un JOIN para traer los nombres y precios de los productos 
        const query = `
            SELECT c.id, p.name, p.price, c.quantity, (p.price * c.quantity) as subtotal
            FROM cart_items c
            JOIN products p ON c.product_id = p.id
            WHERE c.user_id = $1;
        `;
        const result = await pool.query(query, [userId]);
        res.status(200).json(result.rows);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener el carrito" });
    }
};

// ... (mantén las funciones addToCart y getCart que escribimos antes)

const deleteFromCart = async (req, res) => {
    const { productId } = req.params; // Obtenemos el ID desde la URL /api/cart/:productId
    const userId = req.user.user_id;   // Obtenido del token

    try {
        const query = 'DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2';
        const result = await pool.query(query, [userId, productId]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: "Producto no encontrado en el carrito" });
        }

        // Código 204 indica que la petición fue exitosa pero no hay contenido que devolver
        res.status(204).send(); 
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al eliminar el producto" });
    }
};

module.exports = { addToCart, getCart, deleteFromCart };