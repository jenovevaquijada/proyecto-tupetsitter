const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    // 1. Obtener el header 'Authorization' 
    const authHeader = req.headers['authorization'];
    
    // 2. Extraer el token (formato: "Bearer <token>") [cite: 26, 100]
    const token = authHeader && authHeader.split(' ')[1];

    // 3. Si no hay token, responder con 401 Unauthorized 
    if (!token) {
        return res.status(401).json({ 
            error: 'Falta el header Authorization o el token es inválido.' 
        });
    }

    try {
        // 4. Verificar el token usando la clave secreta del .env
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        
        // 5. Adjuntar el user_id al objeto request para usarlo en el carrito
        req.user = verified; 
        
        next(); // Continuar a la ruta solicitada
    } catch (error) {
        // Si el token expiró o es falso, responder 401 [cite: 100, 103]
        res.status(401).json({ error: 'Token inválido o expirado.' });
    }
};

module.exports = { verifyToken };