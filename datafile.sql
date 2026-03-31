-- Tabla de Usuarios (users)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL 
);

-- Tabla de Productos (products)
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INTEGER DEFAULT 0,
    image_url VARCHAR(255)
);

-- Tabla de Carrito (cart_items)
CREATE TABLE cart_items (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1,
    UNIQUE(user_id, product_id)
);

INSERT INTO products (name, description, price, stock, image_url) VALUES
('Snack perro variedades', 'Ideales para entrenar', 8990, 50, 'img/snacksalchichas-01.png'),
('Juguete suave', 'Un momento de relajo para tu perrito', 11990, 12, 'img/peluchehueso-01.jpeg'),
('Bandana', 'Dale a tu mascota el mejor estilo', 7990, 6, 'img/bandana-01.jpeg'),
('Rascador', 'Indispensable para todo michi', 18990, 10, 'img/rascador-01.jpeg'),
('Arnés gato', 'Pasea seguro a tu gatito', 9990, 7, 'img/arnesgato-01.jpeg'),
('Plato elevado para gato', 'Hecho de cerámica, seguro para tu gato', 12990, 5, 'img/platoelevadogato-01.jpeg'),
('Caldo de huesos', 'Suplemento apto para perros y gatos', 6990, 27, 'img/caldohuesos-01.jpeg'),
('Correa paseo perro 2 mt', 'La mejor calidad para los paseos', 25990, 3, 'img/correaperro-02.jpeg'),
('Jockey Dog Mom', 'Estilo para las tutoras', 14990, 6, 'img/jockeybordado-01.jpeg'),
('Arena sanitaria de soya', 'Producto natural y ecológico', 19990, 4, 'img/arenasoya-01.jpeg'),
('Arenero cerrado', 'Espacioso y privado', 22990, 1, 'img/arenero-01.jpeg'),
('Polerón Cat Mom', 'Agrega tu bordado personalizado', 30990, 2, 'img/poleron-02.jpeg');

INSERT INTO services (name, description, price, image_url) VALUES
('Catsitter', 'Cuidado a domicilio para gatos.', 15000, '/img/catsitter.jpg'),
('Dogsitter', 'Cuidado y compañía para perros.', 18000, '/img/dogsitter.jpg'),
('Paseo', 'Paseo recreativo de 45 min.', 7000, '/img/paseos.jpg'),
('Cuidado en Casa', 'Servicio de cuidado en el hogar para mascotas.', 12000, '/img/cuidadoencasa.jpg'),
('Traslado Veterinario', 'Acompañamiento y transporte a consultas veterinarias.', 10000, '/img/traslado.jpg'),
('Hospedaje', 'Hospedaje de día completo.', 25000, '/img/hospedaje.jpg');

UPDATE products SET image_url = '/assets/img/snacksalchichas-01.png' WHERE id = 1;
UPDATE products SET image_url = '/assets/img/peluchehueso-01.jpeg' WHERE id = 2;
UPDATE products SET image_url = '/assets/img/bandana-01.jpeg' WHERE id = 3;
UPDATE products SET image_url = '/assets/img/rascador-01.jpeg' WHERE id = 4;
UPDATE products SET image_url = '/assets/img/arnesgato-01.jpeg' WHERE id = 5;
UPDATE products SET image_url = '/assets/img/platoelevadogato-01.jpeg' WHERE id = 6;
UPDATE products SET image_url = '/assets/img/caldohuesos-01.jpeg' WHERE id = 7;
UPDATE products SET image_url = '/assets/img/correaperro-02.jpeg' WHERE id = 8;
UPDATE products SET image_url = '/assets/img/jockeybordado-01.jpeg' WHERE id = 9;
UPDATE products SET image_url = '/assets/img/arenasoya-01.jpeg' WHERE id = 10;
UPDATE products SET image_url = '/assets/img/arenero-01.jpeg' WHERE id = 11;
UPDATE products SET image_url = '/assets/img/poleron-02.jpeg' WHERE id = 12;

-- 1. Agregamos la columna
ALTER TABLE products ADD COLUMN category VARCHAR(50);

UPDATE products 
SET category = 'gato' 
WHERE name ILIKE '%gato%' 
   OR name ILIKE '%arena%' 
   OR name ILIKE '%rascador%'
   OR name ILIKE '%felino%';

UPDATE products 
SET category = 'perro' 
WHERE name ILIKE '%perro%' 
   OR name ILIKE '%arnes%' 
   OR name ILIKE '%correa%'
   OR name ILIKE '%canino%';

SELECT name, category FROM products; 

SELECT * FROM products;

UPDATE products 
SET category = 'gato' 
WHERE name ILIKE '%gato%' 
   OR name ILIKE '%arenero%' 

UPDATE products 
SET category = 'accesorios' 
WHERE name ILIKE '%mom%' 
   OR name ILIKE '%poleron%' 
   OR name ILIKE '%jockey%' 

UPDATE products 
SET category = 'perro' 
WHERE name ILIKE '%perro%' 
   OR name ILIKE '%hueso%' 

UPDATE products 
SET category = 'perro' 
WHERE name ILIKE '%bandana%' 
   OR name ILIKE '%juguete%' 