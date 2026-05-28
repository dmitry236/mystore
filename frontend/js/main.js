/**
 * Главная страница интернет-магазина
 * Отображает список товаров, загруженных с бэкенда
 */

document.addEventListener('DOMContentLoaded', async () => {
    // Показываем спиннер загрузки
    showLoadingSpinner();
    
    // Загружаем товары с бэкенда
    const products = await getProducts();
    
    // Скрываем спиннер и отображаем товары
    if (products && products.length > 0) {
        renderProducts(products);
    } else {
        showNoProductsMessage();
    }
    
    // Обновляем счетчик корзины в шапке
    await updateCartCount();
});

/**
 * Показывает спиннер загрузки
 */
function showLoadingSpinner() {
    const app = document.getElementById('app');
    if (app) {
        app.innerHTML = `
            <div class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Загрузка...</span>
                </div>
                <p class="mt-3 text-muted">Загрузка товаров...</p>
            </div>
        `;
    }
}

/**
 * Отображает список товаров
 */
function renderProducts(products) {
    const app = document.getElementById('app');
    
    if (!app) return;
    
    // Создаем контейнер для сетки товаров
    let html = `
        <div class="row g-4">
    `;
    
    // Проходим по каждому товару и создаем карточку
    products.forEach(product => {
        // Форматируем цену
        const formattedPrice = product.price.toLocaleString('ru-RU');
        
        // Определяем URL картинки (если нет — заглушка)
        const imageUrl = product.image_url || 'https://via.placeholder.com/300x200?text=Нет+фото';
        
        // Экранируем название для безопасности
        const safeName = escapeHtml(product.name);
        
        // Создаем карточку товара
        html += `
            <div class="col-12 col-sm-6 col-md-4 col-lg-3">
                <div class="card h-100 shadow-sm product-card" data-product-id="${product.id}" style="cursor: pointer; transition: transform 0.2s;">
                    <img src="${imageUrl}" 
                         class="card-img-top" 
                         alt="${safeName}"
                         style="height: 200px; object-fit: cover;"
                         onerror="this.src='https://via.placeholder.com/300x200?text=Ошибка+загрузки'">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${safeName}</h5>
                        <p class="card-text text-muted small">
                            ${product.description ? escapeHtml(product.description.substring(0, 80)) + '...' : 'Описание отсутствует'}
                        </p>
                        <div class="mt-auto">
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="h5 text-primary mb-0">${formattedPrice} ₽</span>
                                <button class="btn btn-sm btn-outline-primary add-to-cart-btn" 
                                        data-product-id="${product.id}"
                                        data-product-name="${safeName}">
                                    <i class="bi bi-cart-plus"></i> Купить
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    html += `
        </div>
    `;
    
    app.innerHTML = html;
    
    // Добавляем обработчики для карточек (клик по карточке = переход на страницу товара)
    attachProductCardHandlers();
    
    // Добавляем обработчики для кнопок "Купить"
    attachAddToCartHandlers();
}

/**
 * Добавляет обработчики кликов по карточкам товаров
 * При клике на карточку (но не на кнопку) переходим на страницу товара
 */
function attachProductCardHandlers() {
    const cards = document.querySelectorAll('.product-card');
    
    cards.forEach(card => {
        card.addEventListener('click', (e) => {
            // Если кликнули не на кнопку "Купить" и не на её дочерние элементы
            if (!e.target.closest('.add-to-cart-btn')) {
                const productId = card.dataset.productId;
                if (productId) {
                    window.location.href = `product.html?id=${productId}`;
                }
            }
        });
    });
}

/**
 * Добавляет обработчики для кнопок "Купить"
 */
function attachAddToCartHandlers() {
    const buttons = document.querySelectorAll('.add-to-cart-btn');
    
    buttons.forEach(btn => {
        // Удаляем старый обработчик, если есть, чтобы не было дублирования
        btn.removeEventListener('click', handleAddToCart);
        // Добавляем новый
        btn.addEventListener('click', handleAddToCart);
    });
}

/**
 * Обработчик добавления товара в корзину
 */
async function handleAddToCart(e) {
    // Останавливаем всплытие, чтобы не сработал клик по карточке
    e.stopPropagation();
    
    const btn = e.currentTarget;
    const productId = parseInt(btn.dataset.productId);
    const productName = btn.dataset.productName;
    
    // Сохраняем оригинальный текст кнопки
    const originalText = btn.innerHTML;
    
    // Показываем состояние загрузки
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Добавление...';
    btn.disabled = true;
    
    // Отправляем запрос на бэкенд
    const result = await addToCart(productId, 1);
    
    // Восстанавливаем кнопку
    btn.innerHTML = originalText;
    btn.disabled = false;
    
    if (result) {
        // Показываем уведомление об успехе
        showNotification(`✅ ${productName} добавлен в корзину`);
        
        // Обновляем счетчик корзины в шапке
        await updateCartCount();
    } else {
        // Показываем уведомление об ошибке
        showNotification(`❌ Не удалось добавить ${productName} в корзину`, 'danger');
    }
}

/**
 * Показывает сообщение, если товары не найдены
 */
function showNoProductsMessage() {
    const app = document.getElementById('app');
    if (app) {
        app.innerHTML = `
            <div class="text-center py-5">
                <i class="bi bi-emoji-frown display-1 text-muted"></i>
                <h3 class="mt-3">Товары не найдены</h3>
                <p class="text-muted">Возможно, вы забыли добавить тестовые данные через seed_data.py</p>
                <button class="btn btn-primary mt-3" onclick="location.reload()">
                    <i class="bi bi-arrow-repeat"></i> Обновить
                </button>
            </div>
        `;
    }
}

/**
 * Показывает всплывающее уведомление (тост)
 * @param {string} message - Текст уведомления
 * @param {string} type - Тип: 'success' (по умолчанию) или 'danger'
 */
function showNotification(message, type = 'success') {
    // Цвета для разных типов
    const bgColor = type === 'danger' ? 'bg-danger' : 'bg-success';
    const icon = type === 'danger' ? 'bi-exclamation-triangle-fill' : 'bi-check-circle-fill';
    
    // Создаем контейнер для тоста
    const toastContainer = document.createElement('div');
    toastContainer.className = 'position-fixed bottom-0 end-0 p-3';
    toastContainer.style.zIndex = '1050';
    toastContainer.innerHTML = `
        <div class="toast show" role="alert" data-bs-autohide="true">
            <div class="toast-body ${bgColor} text-white rounded shadow">
                <i class="bi ${icon} me-2"></i> ${message}
            </div>
        </div>
    `;
    
    document.body.appendChild(toastContainer);
    
    // Автоматически удаляем через 3 секунды
    setTimeout(() => {
        toastContainer.classList.remove('show');
        setTimeout(() => toastContainer.remove(), 300);
    }, 3000);
}

/**
 * Экранирует HTML-символы для предотвращения XSS-атак
 * @param {string} str - Исходная строка
 * @returns {string} - Безопасная строка
 */
function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}