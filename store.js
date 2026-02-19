export function initStore(app) {
    document.addEventListener('submit', (e) => {
        if (e.target.id === 'add-product-form') {
            e.preventDefault();
            handleAddProduct(app);
        }
    });

    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('buy-btn')) {
            const productId = e.target.dataset.id;
            handleBuy(app, productId);
        }
    });
}

function handleAddProduct(app) {
    const name = document.getElementById('p-name').value;
    const price = document.getElementById('p-price').value;
    const unit = document.getElementById('p-unit').value;

    const products = JSON.parse(localStorage.getItem('agrolink_products')) || [];

    const colors = ['#4A8B3F', '#2D5A27', '#D4A373', '#BC4749', '#386641'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newProduct = {
        id: Date.now().toString(),
        name,
        price,
        unit,
        farmerId: app.state.user.id,
        farmerName: app.state.user.name,
        color: randomColor
    };

    products.push(newProduct);
    localStorage.setItem('agrolink_products', JSON.stringify(products));

    app.showToast('Product listed successfully!');
    app.navigate('dashboard');
}

function handleBuy(app, productId) {
    if (!app.state.user) {
        app.showToast('Please login to buy products!', 'error');
        app.navigate('login');
        return;
    }

    const products = JSON.parse(localStorage.getItem('agrolink_products')) || [];
    const product = products.find(p => p.id === productId);

    if (product) {
        app.showToast(`Success! You have purchased ${product.name}.`);
    }
}
