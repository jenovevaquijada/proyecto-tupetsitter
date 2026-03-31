// ==========================================
// 1. CONFIGURACIÓN DEL SLIDER (CORREGIDO)
// ==========================================
const container = document.querySelector('.slider-container');
const slides = document.querySelectorAll('.slide');
let currentIndex = 0;

function updateSlider() {
    if (!container) return; // EL SEGURO
    const offset = -currentIndex * 100;
    container.style.transform = `translateX(${offset}%)`;
}

window.moveSlide = function(direction) {
    if (!container) return;
    currentIndex += direction;
    if (currentIndex >= slides.length) currentIndex = 0;
    if (currentIndex < 0) currentIndex = slides.length - 1;
    updateSlider();
};

if (container && slides.length > 0) {
    setInterval(() => {
        moveSlide(1);
    }, 5000);
}

// ==========================================
// 2. GESTIÓN DE PRODUCTOS Y TIENDA
// ==========================================
async function fetchProducts() {
    try {
        // Pedimos los datos a la API que habilitamos en server.js
        const response = await fetch('/api/products');
        
        if (!response.ok) {
            throw new Error(`Error: ${response.status}`);
        }

        const products = await response.json();
        console.log("✅ Productos cargados:", products);
        
        // Llamamos a la función que usa el Template de Handlebars
        renderProducts(products);
    } catch (error) {
        console.error("❌ Error al cargar productos:", error);
        const list = document.getElementById("product-list");
        if(list) list.innerHTML = `<p>Error al cargar los productos. Revisa la consola.</p>`;
    }
}

function renderProducts(products) {
    const container = document.getElementById("product-list");
    const templateSource = document.getElementById("product-template")?.innerHTML;

    if (!container || !templateSource) return;

    const template = Handlebars.compile(templateSource);
    // IMPORTANTE: Pasamos el objeto { products: products }
    container.innerHTML = template({ products });
}

// Esto dispara la carga cuando la página está lista
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('product-list')) {
        fetchProducts();
    }
});

function renderProducts(products) {
    const productList = document.getElementById("product-list");
    if (!productList) return;
    
    const source = document.getElementById("product-template").innerHTML;
    const template = Handlebars.compile(source);
    const html = template({ products });
    productList.innerHTML = html;
}

// ==========================================
// 3. CARRITO DE COMPRAS
// ==========================================
const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    iconColor: '#7a5c91',
    didOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer)
      toast.addEventListener('mouseleave', Swal.resumeTimer)
    }
});

async function addToCart(productId) {
    const token = localStorage.getItem('token');
    if (!token) {
        Swal.fire({
            icon: 'info',
            title: '¡Ups!',
            text: 'Debes iniciar sesión para comprar.',
            confirmButtonColor: '#7a5c91'
        });
        return;
    }

    try {
        const response = await fetch('/api/cart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ productId, quantity: 1 })
        });

        if (response.ok) {
            Toast.fire({ icon: 'success', title: 'Producto añadido' });
        } else {
            throw new Error();
        }
    } catch (error) {
        Toast.fire({ icon: 'error', title: 'Error al agregar' });
    }
}

// ==========================================
// 4. AUTENTICACIÓN (LOGIN/REGISTER/LOGOUT)
// ==========================================
function logout() {
    localStorage.removeItem('token');
    window.location.href = '/login';
}

const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('token', data.token);
                window.location.href = '/tienda'; 
            } else {
                alert('Error: ' + data.error);
            }
        } catch (error) {
            console.error('Error en el login:', error);
        }
    });
}

// ==========================================
// 5. INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('product-list')) {
        fetchProducts();
    }
    // Si tienes lógica de carga de carrito específica:
    if (document.getElementById('cart-items-body')) {
        // fetchCart(); // Asegúrate de tener esta función definida si la usas
    }
});

// Lógica de Filtros
document.addEventListener('click', (e) => {
    // Detectamos si el clic fue en un botón de filtro
    if (e.target.classList.contains('filter-btn')) {
        const category = e.target.dataset.category.toLowerCase().trim();
        const products = document.querySelectorAll('.product-card');

        // 1. Gestionar estado visual de los botones
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');

        // 2. Filtrar los productos
        products.forEach(product => {
            // Obtenemos la categoría de la card (la que inyectó el template)
            const productCat = (product.dataset.category || 'otros').toLowerCase().trim();

            if (category === 'all' || productCat === category) {
                // Usamos flex o block dependiendo de tu diseño de grid
                product.style.display = 'flex'; 
                // Añadimos una pequeña animación de entrada
                product.style.animation = 'fadeIn 0.5s ease forwards';
            } else {
                product.style.display = 'none';
            }
        });
    }
});

// Lógica para abrir/cerrar el menú en móvil
document.addEventListener('DOMContentLoaded', () => {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('is-active');
            
            // Animación simple opcional para el botón hamburguesa
            navToggle.classList.toggle('open');
        });
    }
    
    // Cerrar el menú si se hace clic en un link (opcional pero recomendado)
    // Dentro del DOMContentLoaded
    const navLinksItems = document.querySelectorAll('.nav-links a');
    navLinksItems.forEach(link => {
        link.addEventListener('click', () => {
            document.getElementById('nav-menu').classList.remove('is-active');
        });
    });
});

document.addEventListener('DOMContentLoaded', function () {
    const myCarousel = document.querySelector('#carouselExample'); // Cambia el ID si es otro
    if (myCarousel) {
        new bootstrap.Carousel(myCarousel, {
            interval: 3000, // Cambia de imagen cada 3 segundos
            ride: 'carousel'
        });
    }
});

