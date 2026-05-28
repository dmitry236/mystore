from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import products, cart
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from exceptions import (
    ProductNotFoundError, 
    CartEmptyError, 
    InsufficientStockError,
    ValidationError,
    create_error_response,
    handle_product_not_found,
    handle_cart_empty,
    handle_insufficient_stock,
    handle_validation_error,
    global_exception_handler
)

# Создаем таблицы в БД (если их нет)
Base.metadata.create_all(bind=engine)

# Создаем приложение
app = FastAPI(
    title="Интернет-магазин API",
    description="Документация API для курсового проекта",
    version="1.0.0"
)

# Настройка CORS (чтобы фронтенд мог обращаться к API)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Подключаем роутеры
app.include_router(products.router)
app.include_router(cart.router)

@app.get("/")
def root():
    return {"message": "Добро пожаловать в API интернет-магазина! Документация: /docs"}

@app.get("/health")
def health_check():
    return {"status": "ok"}


# ========== ПОДКЛЮЧАЕМ ОБРАБОТЧИКИ ==========

# Кастомные исключения
app.add_exception_handler(ProductNotFoundError, handle_product_not_found)
app.add_exception_handler(CartEmptyError, handle_cart_empty)
app.add_exception_handler(InsufficientStockError, handle_insufficient_stock)
app.add_exception_handler(ValidationError, handle_validation_error)

# Обработчик ошибок валидации FastAPI (неправильные типы данных)
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Обработка ошибок валидации запроса (например, id=abc вместо числа)"""
    errors = []
    for error in exc.errors():
        errors.append({
            "field": " -> ".join(str(loc) for loc in error["loc"]),
            "message": error["msg"],
            "type": error["type"]
        })
    
    return create_error_response(
        status_code=422,
        error_type="RequestValidationError",
        message="Некорректные данные в запросе",
        details=errors,
        suggestion="Проверьте типы передаваемых данных."
    )

# Глобальный обработчик для всех остальных ошибок
app.add_exception_handler(Exception, global_exception_handler)