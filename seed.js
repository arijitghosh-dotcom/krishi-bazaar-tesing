export function seedData() {
    // Check if users already exist
    const existingUsers = localStorage.getItem('agrolink_users');
    if (!existingUsers) {
        const demoUsers = [
            {
                id: 'farmer_1',
                name: 'Farmer John',
                email: 'farmer@demo.com',
                password: 'password123',
                role: 'farmer'
            },
            {
                id: 'consumer_1',
                name: 'Alice Smith',
                email: 'consumer@demo.com',
                password: 'password123',
                role: 'consumer'
            }
        ];
        localStorage.setItem('agrolink_users', JSON.stringify(demoUsers));
        console.log('Demo users seeded');
    }

    // Check if products already exist
    const existingProducts = localStorage.getItem('agrolink_products');
    if (!existingProducts) {
        const demoProducts = [
            {
                id: 'p1',
                name: 'Organic Golden Wheat',
                price: '45',
                unit: 'quintal',
                farmerId: 'farmer_1',
                farmerName: 'Farmer John',
                color: '#4A8B3F'
            },
            {
                id: 'p2',
                name: 'Fresh Red Tomatoes',
                price: '2',
                unit: 'kg',
                farmerId: 'farmer_1',
                farmerName: 'Farmer John',
                color: '#BC4749'
            },
            {
                id: 'p3',
                name: 'Basmati Rice',
                price: '80',
                unit: 'bag',
                farmerId: 'farmer_1',
                farmerName: 'Farmer John',
                color: '#D4A373'
            }
        ];
        localStorage.setItem('agrolink_products', JSON.stringify(demoProducts));
        console.log('Demo products seeded');
    }
}
