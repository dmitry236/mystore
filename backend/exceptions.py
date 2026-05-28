from fastapi import HTTPException, Request, status
from fastapi.responses import JSONResponse
from typing import Union, Any

# ========== 1. КАСТОМНЫЕ ИСКЛЮЧЕНИЯ ДЛЯ НАШЕГО МАГАЗИНА ==========

class ShopException(Exception):
    """Базовое исключение для всех ошибок магазина"""
    def __init__(self, message: str, details: Any = None):
        self.message = message
        self.details = details
        super().__init__(self.message)

class ProductNotFoundError(ShopException):
    """Товар не найден (404)"""
    pass

class CartEmptyError(ShopException):
    """Корзина пуста (400)"""
    pass

class InsufficientStockError(ShopException):
    """Недостаточно товара на складе (400)"""
    pass

class ValidationError(ShopException):
    """Ошибка валидации данных (400)"""
    pass

# ========== 2. ФУНКЦИЯ ДЛЯ ФОРМИРОВАНИЯ КРАСИВОГО ОТВЕТА С ОШИБКОЙ ==========

def create_error_response(
    status_code: int,
    error_type: str,
    message: str,
    details: Any = None,
    suggestion: str = None
) -> JSONResponse:
    """
    Создает единообразный ответ с ошибкой для клиента
    
    Пример ответа:
    {
        "error": {
            "status_code": 404,
            "type": "ProductNotFound",
            "message": "Товар с ID 999 не найден",
            "details": "Проверьте правильность ID товара",
            "suggestion": "Используйте GET /products/ для просмотра доступных товаров",
            "timestamp": "2024-01-15T10:30:00"
        }
    }
    """
    from datetime import datetime
    
    error_response = {
        "error": {
            "status_code": status_code,
            "type": error_type,
            "message": message,
            "timestamp": datetime.now().isoformat()
        }
    }
    
    if details:
        error_response["error"]["details"] = details
    if suggestion:
        error_response["error"]["suggestion"] = suggestion
    
    return JSONResponse(status_code=status_code, content=error_response)

# ========== 3. ОБРАБОТЧИКИ ДЛЯ РАЗНЫХ ТИПОВ ОШИБОК ==========

# Обработчик: товар не найден
def handle_product_not_found(request: Request, exc: ProductNotFoundError):
    return create_error_response(
        status_code=404,
        error_type="ProductNotFound",
        message=exc.message,
        details=exc.details,
        suggestion="Проверьте ID товара. Используйте GET /products/ для получения списка доступных товаров."
    )

# Обработчик: корзина пуста
def handle_cart_empty(request: Request, exc: CartEmptyError):
    return create_error_response(
        status_code=400,
        error_type="CartEmpty",
        message=exc.message,
        details=exc.details,
        suggestion="Добавьте товары в корзину через POST /cart/add перед оформлением заказа."
    )

# Обработчик: недостаточно товара
def handle_insufficient_stock(request: Request, exc: InsufficientStockError):
    return create_error_response(
        status_code=400,
        error_type="InsufficientStock",
        message=exc.message,
        details=exc.details,
        suggestion="Уменьшите количество товара или выберите другой товар."
    )

# Обработчик: ошибка валидации
def handle_validation_error(request: Request, exc: ValidationError):
    return create_error_response(
        status_code=400,
        error_type="ValidationError",
        message=exc.message,
        details=exc.details,
        suggestion="Проверьте правильность заполнения полей."
    )

# ========== 4. ГЛОБАЛЬНЫЙ ОБРАБОТЧИК ДЛЯ ВСЕХ НЕОБРАБОТАННЫХ ОШИБОК ==========

async def global_exception_handler(request: Request, exc: Exception):
    """Ловит любые необработанные ошибки"""
    import traceback
    
    # Логируем ошибку для разработчика (в консоль)
    print(f"[ERROR] {exc.__class__.__name__}: {exc}")
    print(traceback.format_exc())
    
    return create_error_response(
        status_code=500,
        error_type="InternalServerError",
        message="Произошла внутренняя ошибка сервера",
        details="Пожалуйста, попробуйте позже или обратитесь к администратору.",
        suggestion="Перезагрузите страницу или попробуйте выполнить действие позже."
    )