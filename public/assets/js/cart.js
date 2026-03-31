let cart = JSON.parse(localStorage.getItem('cart')) || [];

document.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-add-cart')) {
        const button = e.target;
        const item = {
            id: button.dataset.id,
            name: button.dataset.name,
            price: parseFloat(button.dataset.price),
            image: button.dataset.image,
            quantity: 1
        };

        addItemToCart(item);
    }
});

function addItemToCart(newItem) {
    const exists = cart.find(item => item.id === newItem.id);
    
    if (exists) {
        exists.quantity++;
    } else {
        cart.push(newItem);
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    alert(`${newItem.name} añadido al carrito 🐾`);
    console.log("Carrito actual:", cart);
}