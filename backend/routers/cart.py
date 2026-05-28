from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from crud import add_to_cart, get_cart, create_order_from_cart
from schemas import CartItemCreate, CartResponse, OrderResponse
from exceptions import ProductNotFoundError, InsufficientStockError, CartEmptyError, ValidationError


router = APIRouter(prefix="/cart", tags=["cart"])
CURRENT_USER_ID = 1

@router.post("/add", response_model=dict)
def add_item_to_cart(item: CartItemCreate, db: Session = Depends(get_db)):
    """Добавить товар в корзину с проверками"""
    
    # Проверка количества
    if item.quantity < 1:
        raise ValidationError(
            message="Количество товара должно быть не менее 1",
            details={"quantity": item.quantity, "min": 1}
        )
    
    if item.quantity > 99:
        raise ValidationError(
            message="За один раз можно добавить не более 99 единиц товара",
            details={"quantity": item.quantity, "max": 99}
        )
    
    # Проверяем, существует ли товар (через CRUD)
    from crud import get_product
    product = get_product(db, item.product_id)
    if not product:
        raise ProductNotFoundError(
            message=f"Товар с ID {item.product_id} не существует",
            details={"product_id": item.product_id},
            suggestion="Проверьте правильность ID товара"
        )
    
    # Проверяем наличие на складе
    if product.stock_quantity < item.quantity:
        raise InsufficientStockError(
            message=f"Недостаточно товара на складе",
            details={
                "requested": item.quantity,
                "available": product.stock_quantity,
                "product_name": product.name
            },
            suggestion=f"Доступно только {product.stock_quantity} шт. товара '{product.name}'"
        )
    
    result = add_to_cart(db, CURRENT_USER_ID, item)
    return {"message": "Товар добавлен в корзину", "cart_item_id": result.id}

@router.get("/", response_model=CartResponse)
def view_cart(db: Session = Depends(get_db)):
    """Посмотреть содержимое корзины"""
    cart_data = get_cart(db, CURRENT_USER_ID)
    
    # Если корзина пуста, возвращаем понятное сообщение (не ошибку, просто пустую корзину)
    if not cart_data["items"]:
        return {"items": [], "total": 0}
    
    return cart_data

@router.post("/checkout", response_model=OrderResponse)
def checkout(db: Session = Depends(get_db)):
    """Оформить заказ (корзина -> заказ)"""
    cart_data = get_cart(db, CURRENT_USER_ID)
    
    # Проверка, что корзина не пуста
    if not cart_data["items"]:
        raise CartEmptyError(
            message="Нельзя оформить пустую корзину",
            details={"user_id": CURRENT_USER_ID, "cart_items_count": 0},
            suggestion="Добавьте товары в корзину перед оформлением заказа"
        )
    
    order = create_order_from_cart(db, CURRENT_USER_ID)
    if not order:
        raise HTTPException(status_code=500, detail="Не удалось создать заказ")
    
    return order