const path = require('path');

const uploadFile = (req, res) => {
    // 1. Verificar si se envió un archivo
    if (!req.files || Object.keys(req.files).length === 0) {
        return res.status(400).json({ error: 'No se ha seleccionado ningún archivo.' });
    }

    const { imagen } = req.files; // El campo del formulario debe llamarse "imagen"
    const allowedExtensions = ['.jpg', '.jpeg', '.png'];
    const extension = path.extname(imagen.name).toLowerCase();

    // 2. Validar extensión [cite: 93]
    if (!allowedExtensions.includes(extension)) {
        return res.status(400).json({ error: 'Formato no permitido. Usa JPG o PNG.' });
    }

    // 3. Crear nombre final (ejemplo: 2025-09-30_nombre.jpg) 
    const date = new Date().toISOString().split('T')[0];
    const finalName = `${date}_${imagen.name}`;
    const uploadPath = path.join(__dirname, '../../uploads/', finalName);

    // 4. Mover el archivo a la carpeta /uploads
    imagen.mv(uploadPath, (err) => {
        if (err) return res.status(500).send(err);

        // Responder con el nombre y la ruta final [cite: 94]
        res.status(200).json({
            message: "Archivo recibido",
            nombre_original: imagen.name,
            guardado_como: `uploads/${finalName}`
        });
    });
};

module.exports = { uploadFile };