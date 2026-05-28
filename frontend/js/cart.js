document.addEventListener('DOMContentLoaded', async () => {
    await renderCart();
});

async function renderCart() {
    const cart = await getCart();
    const app = document.getElementById('app');
    
    if (cart.items.length === 0) {
        app.innerHTML = `
            <div class="text-center py-5">
                <i class="bi bi-cart-x display-1 text-muted"></i>
                <h3 class="mt-3">Корзина пуста</h3>
                <a href="index.html" class="btn btn-primary mt-3">Перейти к покупкам</a>
            </div>
        `;
        return;
    }
    
    // Отображаем товары в корзине
    let itemsHtml = '<div class="table-responsive"><table class="table table-hover"><thead><tr><th>Товар</th><th>Цена</th><th>Кол-во</th><th>Сумма</th></tr></thead><tbody>';
    
    cart.items.forEach(item => {
        itemsHtml += `
            <tr>
                <td>${item.product_name}</td>
                <td>${item.product_price.toLocaleString()} ₽</td>
                <td>${item.quantity}</td>
                <td class="fw-bold">${item.subtotal.toLocaleString()} ₽</td>
            </tr>
        `;
    });
    
    itemsHtml += `</tbody><tfoot><tr class="table-active"><td colspan="3" class="text-end fw-bold">Итого:</td><td class="fw-bold fs-5 text-primary">${cart.total.toLocaleString()} ₽</td></tr></tfoot></table></div>`;
    
    app.innerHTML = `
        <h2 class="mb-4"><i class="bi bi-cart"></i> Моя корзина</h2>
        ${itemsHtml}
        <div class="d-flex justify-content-between mt-4">
            <a href="index.html" class="btn btn-outline-secondary">
                <i class="bi bi-arrow-left"></i> Продолжить покупки
            </a>
            <button id="checkoutBtn" class="btn btn-success btn-lg">
                <i class="bi bi-credit-card"></i> Оформить заказ
            </button>
        </div>
    `;
    
    document.getElementById('checkoutBtn').addEventListener('click', async () => {
        const order = await checkout();
        if (order) {
            alert(`Заказ №${order.id} оформлен! Сумма: ${order.total_amount} ₽`);
            window.location.href = 'index.html';
        }
    });
}