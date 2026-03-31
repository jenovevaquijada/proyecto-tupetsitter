document.querySelectorAll('.filter-btn').forEach(button => {
    button.addEventListener('click', () => {
        // 1. Cambiar estado visual de los botones
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        const category = button.dataset.category;
        const products = document.querySelectorAll('.product-card');

        // 2. Filtrar las cards
        products.forEach(product => {
            if (category === 'all' || product.dataset.category === category) {
                product.classList.remove('hidden');
            } else {
                product.classList.add('hidden');
            }
        });
    });
});