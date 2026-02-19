export function initAuth(app) {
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

    const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password,
        role
    };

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
