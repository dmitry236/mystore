// Базовый URL бэкенда
const API_BASE = 'http://localhost:8000';

// ========== ТОВАРЫ ==========
async function getProducts() {
    try {
        const response = await fetch(`${API_BASE}/products/`);
        if (!response.ok) throw new Error('Ошибка загрузки товаров');
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        return [];
    }
}

async function getProductById(id) {
    try {
        const response = await fetch(`${API_BASE}/products/${id}`);
        if (!response.ok) throw new Error('Товар не найден');
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        return null;
    }
}

// ========== КОРЗИНА ==========
async function addToCart(productId, quantity = 1) {
    try {
        const response = await fetch(`${API_BASE}/cart/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ product_id: productId, quantity: quantity })
        });
        
        if (!response.ok) throw new Error('Ошибка добавления в корзину');
        
        const result = await response.json();
        // Обновляем счетчик в шапке
        updateCartCount();
        return result;
    } catch (error) {
        console.error('API Error:', error);
        alert('Не удалось добавить товар в корзину');
        return null;
    }
}

async function getCart() {
    try {
        const response = await fetch(`${API_BASE}/cart/`);
        if (!response.ok) throw new Error('Ошибка загрузки корзины');
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        return { items: [], total: 0 };
    }
}

async function checkout() {
    try {
        const response = await fetch(`${API_BASE}/cart/checkout`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        if (!response.ok) throw new Error('Ошибка оформления заказа');
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        alert('Не удалось оформить заказ');
        return null;
    }
}

// ========== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ==========
async function updateCartCount() {
    const cart = await getCart();
    const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    
    const cartBadge = document.getElementById('cartCount');
    if (cartBadge) {
        cartBadge.textContent = count;
        cartBadge.style.display = count > 0 ? 'inline-block' : 'none';
    }
}

// Загружаем счетчик корзины при загрузке любой страницы
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
});