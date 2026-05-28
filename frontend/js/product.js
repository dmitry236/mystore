/**
 * Страница карточки товара
 * Получает ID из URL, загружает данные с бэкенда и отображает
 */

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Получаем ID товара из URL (?id=1)
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    // 2. Проверяем, есть ли ID
    if (!productId) {
        showError('Товар не указан');
        return;
    }
    
    // 3. Загружаем товар с бэкенда
    const product = await getProductById(productId);
    
    // 4. Проверяем, найден ли товар
    if (!product) {
        showError('Товар не найден');
        return;
    }
    
    // 5. Отображаем карточку товара
    renderProductCard(product);
    
    // 6. Настраиваем обработчики кнопок
    setupEventListeners(product);
});

/**
 * Отображает карточку товара
 */
function renderProductCard(product) {
    const app = document.getElementById('app');
    
    // Определяем цену с копейками для красивого отображения
    const formattedPrice = product.price.toLocaleString('ru-RU');
    
    // Формируем HTML
    app.innerHTML = `
        <div class="row">
            <!-- Левая колонка: картинка -->
            <div class="col-12 col-md-6 mb-4 mb-md-0">
                <img src="${product.image_url || 'https://via.placeholder.com/500x400?text=Нет+фото'}" 
                     class="img-fluid rounded shadow product-image" 
                     alt="${escapeHtml(product.name)}"
                     style="width: 100%; max-height: 400px; object-fit: contain;">
            </div>
            
            <!-- Правая колонка: информация о товаре -->
            <div class="col-12 col-md-6">
                <!-- Хлебные крошки (навигация) -->
                <nav aria-label="breadcrumb">
                    <ol class="breadcrumb">
                        <li class="breadcrumb-item"><a href="index.html">Главная</a></li>
                        <li class="breadcrumb-item active" aria-current="page">${escapeHtml(product.name)}</li>
                    </ol>
                </nav>
                
                <!-- Название -->
                <h1 class="mb-3">${escapeHtml(product.name)}</h1>
                
                <!-- Рейтинг (заглушка, можно убрать) -->
                <div class="mb-3">
                    <i class="bi bi-star-fill text-warning"></i>
                    <i class="bi bi-star-fill text-warning"></i>
                    <i class="bi bi-star-fill text-warning"></i>
                    <i class="bi bi-star-fill text-warning"></i>
                    <i class="bi bi-star-half text-warning"></i>
                    <span class="text-muted ms-2">(15 отзывов)</span>
                </div>
                
                <!-- Цена -->
                <div class="mb-4">
                    <span class="display-5 fw-bold text-primary">${formattedPrice} ₽</span>
                    ${product.old_price ? `<span class="text-muted text-decoration-line-through ms-2">${product.old_price.toLocaleString()} ₽</span>` : ''}
                </div>
                
                <!-- Наличие -->
                <div class="mb-3">
                    ${product.stock_quantity > 0 
                        ? `<span class="badge bg-success"><i class="bi bi-check-circle"></i> В наличии (${product.stock_quantity} шт.)</span>`
                        : `<span class="badge bg-danger"><i class="bi bi-x-circle"></i> Нет в наличии</span>`
                    }
                </div>
                
                <!-- Описание -->
                <div class="mb-4">
                    <h5>Описание</h5>
                    <p class="text-muted">${escapeHtml(product.description) || 'Описание отсутствует'}</p>
                </div>
                
                <!-- Характеристики (если есть) -->
                ${product.specifications ? `
                <div class="mb-4">
                    <h5>Характеристики</h5>
                    <ul class="list-unstyled">
                        ${Object.entries(product.specifications).map(([key, value]) => `
                            <li><strong>${key}:</strong> ${value}</li>
                        `).join('')}
                    </ul>
                </div>
                ` : ''}
                
                <hr>
                
                <!-- Количество и кнопка добавления в корзину -->
                <div class="row align-items-center g-3">
                    <div class="col-4 col-md-3">
                        <label for="quantity" class="form-label">Количество</label>
                        <div class="input-group">
                            <button class="btn btn-outline-secondary" type="button" id="decrementBtn">
                                <i class="bi bi-dash"></i>
                            </button>
                            <input type="number" id="quantity" class="form-control text-center" value="1" min="1" max="${product.stock_quantity || 99}" style="max-width: 70px;">
                            <button class="btn btn-outline-secondary" type="button" id="incrementBtn">
                                <i class="bi bi-plus"></i>
                            </button>
                        </div>
                    </div>
                    <div class="col-8 col-md-9">
                        <button id="addToCartBtn" class="btn btn-primary btn-lg w-100" ${product.stock_quantity === 0 ? 'disabled' : ''}>
                            <i class="bi bi-cart-plus"></i> Добавить в корзину
                        </button>
                    </div>
                </div>
                
                <!-- Кнопка перехода в корзину -->
                <div class="mt-3">
                    <a href="cart.html" class="btn btn-outline-secondary w-100">
                        <i class="bi bi-cart"></i> Перейти в корзину
                    </a>
                </div>
            </div>
        </div>
    `;
}

/**
 * Настройка обработчиков событий (кнопки +/-, добавление в корзину)
 */
function setupEventListeners(product) {
    const quantityInput = document.getElementById('quantity');
    const decrementBtn = document.getElementById('decrementBtn');
    const incrementBtn = document.getElementById('incrementBtn');
    const addToCartBtn = document.getElementById('addToCartBtn');
    
    const maxQuantity = product.stock_quantity || 99;
    
    // Кнопка "-"
    if (decrementBtn) {
        decrementBtn.addEventListener('click', () => {
            let val = parseInt(quantityInput.value);
            if (val > 1) {
                quantityInput.value = val - 1;
            }
        });
    }
    
    // Кнопка "+"
    if (incrementBtn) {
        incrementBtn.addEventListener('click', () => {
            let val = parseInt(quantityInput.value);
            if (val < maxQuantity) {
                quantityInput.value = val + 1;
            }
        });
    }
    
    // Защита от ручного ввода некорректных значений
    if (quantityInput) {
        quantityInput.addEventListener('change', () => {
            let val = parseInt(quantityInput.value);
            if (isNaN(val) || val < 1) {
                quantityInput.value = 1;
            } else if (val > maxQuantity) {
                quantityInput.value = maxQuantity;
            }
        });
    }
    
    // Кнопка "Добавить в корзину"
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', async () => {
            const quantity = parseInt(quantityInput.value);
            
            // Показываем состояние загрузки
            const originalText = addToCartBtn.innerHTML;
            addToCartBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> Добавление...';
            addToCartBtn.disabled = true;
            
            // Отправляем запрос
            const result = await addToCart(product.id, quantity);
            
            // Восстанавливаем кнопку
            addToCartBtn.innerHTML = originalText;
            addToCartBtn.disabled = false;
            
            if (result) {
                showNotification(`✅ ${product.name} добавлен в корзину (${quantity} шт.)`);
                
                // Обновляем счетчик в шапке
                await updateCartCount();
            }
        });
    }
}

/**
 * Показать уведомление
 */
function showNotification(message) {
    // Создаем контейнер для тоста
    const toastContainer = document.createElement('div');
    toastContainer.className = 'position-fixed bottom-0 end-0 p-3';
    toastContainer.style.zIndex = '1050';
    toastContainer.innerHTML = `
        <div class="toast show" role="alert" data-bs-autohide="true" data-bs-delay="3000">
            <div class="toast-body bg-success text-white rounded">
                <i class="bi bi-check-circle-fill me-2"></i> ${message}
            </div>
        </div>
    `;
    
    document.body.appendChild(toastContainer);
    
    // Автоматически удаляем через 3 секунды
    setTimeout(() => {
        toastContainer.remove();
    }, 3000);
}

/**
 * Показать ошибку, если товар не найден
 */
function showError(message) {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="alert alert-danger text-center py-5">
            <i class="bi bi-exclamation-triangle-fill display-4"></i>
            <h3 class="mt-3">${message}</h3>
            <a href="index.html" class="btn btn-primary mt-3">Вернуться на главную</a>
        </div>
    `;
}

/**
 * Простая защита от XSS (экранирование HTML)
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