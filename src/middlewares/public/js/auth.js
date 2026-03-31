async function login(email, password) {
    const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok) {
        // Guardamos el token para futuras peticiones 
        localStorage.setItem('token', data.token);
        window.location.href = '/productos.html';
    } else {
        alert('Error: ' + data.error);
    }
}