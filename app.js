// --- Demo Data Seeder ---
function seedData() {
    const existingUsers = localStorage.getItem('agrolink_users');
    if (!existingUsers) {
        const demoUsers = [
            { id: 'farmer_1', name: 'Farmer John', email: 'farmer@demo.com', password: 'password123', role: 'farmer' },
            { id: 'consumer_1', name: 'Alice Smith', email: 'consumer@demo.com', password: 'password123', role: 'consumer' }
        ];
        localStorage.setItem('agrolink_users', JSON.stringify(demoUsers));
    }

    const existingProducts = localStorage.getItem('agrolink_products');
    if (!existingProducts) {
        const demoProducts = [
            { id: 'p1', name: 'Organic Golden Wheat', price: '45', unit: 'quintal', farmerId: 'farmer_1', farmerName: 'Farmer John', color: '#4A8B3F' },
            { id: 'p2', name: 'Fresh Red Tomatoes', price: '2', unit: 'kg', farmerId: 'farmer_1', farmerName: 'Farmer John', color: '#BC4749' },
            { id: 'p3', name: 'Basmati Rice', price: '80', unit: 'bag', farmerId: 'farmer_1', farmerName: 'Farmer John', color: '#D4A373' }
        ];
        localStorage.setItem('agrolink_products', JSON.stringify(demoProducts));
    }
}

// --- Auth Module ---
function initAuth(app) {
    document.addEventListener('submit', (e) => {
        if (e.target.id === 'register-form') {
            e.preventDefault();
            handleRegister(app);
        }
        if (e.target.id === 'login-form') {
            e.preventDefault();
            handleLogin(app);
        }
    });

    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('role-btn')) {
            document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
        }
    });
}

function handleRegister(app) {
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const role = document.querySelector('.role-btn.active').dataset.role;

    const users = JSON.parse(localStorage.getItem('agrolink_users')) || [];
    if (users.find(u => u.email === email)) {
        app.showToast('User already exists!', 'error');
        return;
    }

    const newUser = { id: Date.now().toString(), name, email, password, role };
    users.push(newUser);
    localStorage.setItem('agrolink_users', JSON.stringify(users));

    app.showToast('Account created successfully!');
    app.navigate('login');
}

function handleLogin(app) {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const users = JSON.parse(localStorage.getItem('agrolink_users')) || [];
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        localStorage.setItem('agrolink_user', JSON.stringify(user));
        app.state.user = user;
        app.showToast(`Welcome back, ${user.name}!`);
        app.navigate(user.role === 'farmer' ? 'dashboard' : 'marketplace');
    } else {
        app.showToast('Invalid credentials!', 'error');
    }
}

// --- Store Module ---
function initStore(app) {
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
        name, price, unit,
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
    if (product) app.showToast(`Success! You have purchased ${product.name}.`);
}

// --- Main Application ---
const app = {
    state: {
        currentView: 'home',
        user: JSON.parse(localStorage.getItem('agrolink_user')) || null,
        products: [],
        viewHistory: ['home'],
        theme: localStorage.getItem('krishi_theme') || 'light'
    },

    init() {
        console.log('KrishiBazaar Initializing...');
        if (window.lucide) window.lucide.createIcons();
        seedData();
        initAuth(this);
        initStore(this);
        this.applyTheme();
        this.bindEvents();
        this.navigate(this.state.currentView);
    },

    bindEvents() {
        // Global navigation listener
        document.addEventListener('click', (e) => {
            const link = e.target.closest('[data-view]');
            const logo = e.target.closest('.logo');

            if (link || logo) {
                e.preventDefault();
                const view = link ? link.getAttribute('data-view') : 'home';
                console.log('Link or logo clicked, target view:', view);
                this.navigate(view);
            }
        });

        const mobileBtn = document.getElementById('mobile-menu-btn');
        if (mobileBtn) {
            mobileBtn.addEventListener('click', () => {
                const navLinks = document.getElementById('nav-links');
                navLinks.classList.toggle('active');
            });
        }

        document.addEventListener('click', (e) => {
            if (e.target.id === 'fill-demo-farmer') {
                document.getElementById('login-email').value = 'farmer@demo.com';
                document.getElementById('login-password').value = 'password123';
            }
            if (e.target.id === 'fill-demo-consumer') {
                document.getElementById('login-email').value = 'consumer@demo.com';
                document.getElementById('login-password').value = 'password123';
            }
        });

        // Theme Toggle
        const themeBtn = document.getElementById('theme-toggle');
        if (themeBtn) {
            themeBtn.onclick = () => {
                this.state.theme = this.state.theme === 'light' ? 'dark' : 'light';
                localStorage.setItem('krishi_theme', this.state.theme);
                this.applyTheme();
            };
        }
    },

    applyTheme() {
        const isDark = this.state.theme === 'dark';
        document.body.classList.toggle('dark-mode', isDark);
        document.body.classList.toggle('light-mode', !isDark);

        const icon = document.getElementById('theme-icon');
        if (icon) {
            icon.setAttribute('data-lucide', isDark ? 'sun' : 'moon');
            if (window.lucide) window.lucide.createIcons();
        }
    },

    navigate(view) {
        console.log(`KrishiBazaar: Navigating to [${view}]`);
        if (!view) view = 'home';

        this.state.currentView = view;
        this.renderView(view);
        this.updateNav();

        if (window.lucide) {
            try {
                window.lucide.createIcons();
            } catch (err) {
                console.warn('Lucide icons update failed', err);
            }
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    renderView(view) {
        const root = document.getElementById('app-root');
        const views = {
            home: this.homeTemplate,
            login: this.loginTemplate,
            register: this.registerTemplate,
            marketplace: this.marketplaceTemplate,
            dashboard: this.dashboardTemplate,
            'add-product': this.addProductTemplate
        };
        const templateFunc = views[view] || views.home;
        root.innerHTML = templateFunc.call(this);
    },

    updateNav() {
        const navLinks = document.getElementById('nav-links');
        const user = this.state.user;
        let authItems = '';
        if (user) {
            authItems = `
                <li><a href="#" data-view="marketplace">Marketplace</a></li>
                ${user.role === 'farmer' ? '<li><a href="#" data-view="dashboard">Dashboard</a></li>' : ''}
                <li class="user-profile">
                    <span>Hi, ${user.name}</span>
                    <button class="btn btn-outline btn-sm logout-btn" id="logout-btn">Logout</button>
                </li>
            `;
        } else {
            authItems = `
                <li><a href="#" data-view="home">Home</a></li>
                <li><a href="#" data-view="marketplace">Marketplace</a></li>
                <li class="auth-buttons">
                    <button class="btn btn-outline" data-view="login">Login</button>
                    <button class="btn btn-primary" data-view="register">Register</button>
                </li>
            `;
        }
        navLinks.innerHTML = authItems;
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.onclick = () => {
                localStorage.removeItem('agrolink_user');
                this.state.user = null;
                this.navigate('home');
            };
        }
    },

    homeTemplate() {
        return `
            <section id="home-view" class="view active">
                <div class="hero">
                    <div class="hero-content container">
                        <h1 class="hero-title">Direct from the Farm to <span class="text-gradient">Your Table.</span></h1>
                        <p class="hero-subtitle">Supporting local farmers, ensuring fair prices, and delivering the freshest produce to your doorstep.</p>
                        <div class="hero-actions">
                            <button class="btn btn-primary btn-lg" data-view="marketplace">Explore Marketplace</button>
                            ${this.state.user ? '' : '<button class="btn btn-outline btn-lg" data-view="register">Join as Farmer</button>'}
                        </div>
                    </div>
                </div>
            </section>
        `;
    },

    loginTemplate() {
        return `
            <section class="view container page-center">
                <div class="auth-card glass-card">
                    <h2>Welcome Back</h2>
                    <form id="login-form" class="auth-form">
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="login-email" required placeholder="Enter your email">
                        </div>
                        <div class="form-group">
                            <label>Password</label>
                            <input type="password" id="login-password" required placeholder="••••••••">
                        </div>
                        <button type="submit" class="btn btn-primary btn-full">Login</button>
                    </form>
                    <div class="demo-login-box">
                        <p>Want to test? <button class="btn-text" id="fill-demo-farmer">Farmer Demo</button> or <button class="btn-text" id="fill-demo-consumer">Consumer Demo</button></p>
                    </div>
                    <p class="auth-footer">Don't have an account? <a href="#" data-view="register">Register</a></p>
                </div>
            </section>
        `;
    },

    registerTemplate() {
        return `
            <section class="view container page-center">
                <div class="auth-card glass-card">
                    <h2>Join AgroLink</h2>
                    <div class="role-selector">
                        <button class="role-btn active" data-role="consumer">Consumer</button>
                        <button class="role-btn" data-role="farmer">Farmer</button>
                    </div>
                    <form id="register-form" class="auth-form">
                        <div class="form-group">
                            <label>Full Name</label>
                            <input type="text" id="reg-name" required placeholder="John Doe">
                        </div>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="reg-email" required placeholder="john@example.com">
                        </div>
                        <div class="form-group">
                            <label>Password</label>
                            <input type="password" id="reg-password" required placeholder="••••••••">
                        </div>
                        <button type="submit" class="btn btn-primary btn-full">Create Account</button>
                    </form>
                    <p class="auth-footer">Already have an account? <a href="#" data-view="login">Login</a></p>
                </div>
            </section>
        `;
    },

    marketplaceTemplate() {
        const products = JSON.parse(localStorage.getItem('agrolink_products')) || [];
        const productGrid = products.length > 0
            ? products.map(p => `
                <div class="product-card glass-card">
                    <div class="product-img-m" style="background: ${p.color || '#4A8B3F'}"></div>
                    <div class="product-info">
                        <h3>${p.name}</h3>
                        <p class="farmer-name">By ${p.farmerName}</p>
                        <div class="product-footer">
                            <span class="price">$${p.price}/${p.unit}</span>
                            <button class="btn btn-primary btn-sm buy-btn" data-id="${p.id}">Buy</button>
                        </div>
                    </div>
                </div>
            `).join('')
            : '<div class="empty-state"><p>No products available yet. Farmers are harvesting!</p></div>';

        return `
            <section class="view container">
                <div class="section-header">
                    <h2>Marketplace</h2>
                    <p>Direct produce from local farms</p>
                </div>
                <div class="product-grid">
                    ${productGrid}
                </div>
            </section>
        `;
    },

    dashboardTemplate() {
        if (!this.state.user || this.state.user.role !== 'farmer') return '<div class="container"><p>Access Denied</p></div>';
        const myProducts = (JSON.parse(localStorage.getItem('agrolink_products')) || []).filter(p => p.farmerId === this.state.user.id);
        return `
            <section class="view container">
                <div class="section-header-flex">
                    <div>
                        <h2>Farmer Dashboard</h2>
                    </div>
                    <button class="btn btn-primary" data-view="add-product"><i data-lucide="plus"></i> Add Product</button>
                </div>
                <div class="product-grid">
                    ${myProducts.map(p => `
                        <div class="product-card glass-card">
                            <div class="product-img-m" style="background: ${p.color || '#4A8B3F'}"></div>
                            <div class="product-info">
                                <h3>${p.name}</h3>
                                <div class="product-footer">
                                    <span class="price">$${p.price}/${p.unit}</span>
                                    <span class="status-badge">Active</span>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </section>
        `;
    },

    addProductTemplate() {
        return `
            <section class="view container page-center">
                <div class="auth-card glass-card">
                    <h2>List New Product</h2>
                    <form id="add-product-form" class="auth-form">
                        <div class="form-group">
                            <label>Product Name</label>
                            <input type="text" id="p-name" required placeholder="e.g. Organic Tomatoes">
                        </div>
                        <div class="form-group">
                            <label>Price ($)</label>
                            <input type="number" id="p-price" required placeholder="45">
                        </div>
                        <div class="form-group">
                            <label>Unit (e.g. kg, quintal)</label>
                            <input type="text" id="p-unit" required placeholder="kg">
                        </div>
                        <button type="submit" class="btn btn-primary btn-full">Post Product</button>
                    </form>
                    <button class="btn btn-outline btn-full mt-1" data-view="dashboard">Cancel</button>
                </div>
            </section>
        `;
    },

    privacyTemplate() {
        return `
            <section class="view container">
                <div class="legal-content glass-card">
                    <h1>Privacy Policy</h1>
                    <p class="text-muted">Last Updated: February 2026</p>
                    <div class="legal-body">
                        <h3>1. Information We Collect</h3>
                        <p>At KrishiBazaar, we collect minimal information necessary to connect farmers and consumers. This includes your name, email address, and role-specific details provided during registration.</p>
                        
                        <h3>2. How We Use Your Data</h3>
                        <p>Your data is used solely for the operation of the marketplace, including authentication and facilitating communication between buyers and sellers.</p>
                        
                        <h3>3. Data Storage</h3>
                        <p>For this prototype, all data is stored locally in your browser's LocalStorage. We do not transmit your personal data to external servers.</p>
                        
                        <h3>4. Your Rights</h3>
                        <p>You can clear your data at any time by clearing your browser's local storage or using the 'Logout' feature.</p>
                    </div>
                    <button class="btn btn-primary mt-1" data-view="home">Back to Home</button>
                </div>
            </section>
        `;
    },

    termsTemplate() {
        return `
            <section class="view container">
                <div class="legal-content glass-card">
                    <h1>Terms of Service</h1>
                    <p class="text-muted">Effective Date: February 2026</p>
                    <div class="legal-body">
                        <h3>1. Acceptance of Terms</h3>
                        <p>By using KrishiBazaar, you agree to abide by these terms. This platform is a prototype designed to demonstrate farmer-to-consumer connectivity.</p>
                        
                        <h3>2. User Responsibilities</h3>
                        <p>Farmers are responsible for the accuracy of their product listings. Consumers are responsible for their purchase decisions.</p>
                        
                        <h3>3. Limitation of Liability</h3>
                        <p>KrishiBazaar is provided "as is". We are not responsible for any transactions, product quality, or data loss occurring through the use of this prototype.</p>
                        
                        <h3>4. Fair Trade</h3>
                        <p>We encourage fair pricing and honest representation of all farm produce listed on our platform.</p>
                    </div>
                    <button class="btn btn-primary mt-1" data-view="home">Back to Home</button>
                </div>
            </section>
        `;
    },

    contactTemplate() {
        return `
            <section class="view container page-center">
                <div class="auth-card glass-card">
                    <h2>Contact Us</h2>
                    <p class="text-muted">Have questions? We'd love to hear from you.</p>
                    <div class="contact-info">
                        <div class="contact-item">
                            <i data-lucide="mail"></i>
                            <span>support@krishibazaar.com</span>
                        </div>
                        <div class="contact-item">
                            <i data-lucide="phone"></i>
                            <span>+1 (555) 123-AGRO</span>
                        </div>
                        <div class="contact-item">
                            <i data-lucide="map-pin"></i>
                            <span>123 Farm Lane, Green Valley</span>
                        </div>
                    </div>
                    <form id="contact-form" class="auth-form">
                        <div class="form-group">
                            <label>Your Message</label>
                            <textarea id="contact-msg" class="form-textarea" required placeholder="How can we help?"></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-full">Send Message</button>
                    </form>
                    <button class="btn btn-outline btn-full mt-1" data-view="home">Back to Home</button>
                </div>
            </section>
        `;
    },

    showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
};

// Initialize app directly (safe for local files)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => app.init());
} else {
    app.init();
}
