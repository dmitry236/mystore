from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from crud import add_to_cart, get_cart, create_order_from_cart
from schemas import CartItemCreate, CartResponse, OrderResponse

router = APIRouter(prefix="/cart", tags=["cart"])

# Временно используем фиксированного пользователя (user_id=1)
# На защите можно добавить настоящую авторизацию
CURRENT_USER_ID = 1

@router.post("/add", response_model=dict)
def add_item_to_cart(item: CartItemCreate, db: Session = Depends(get_db)):
    """Добавить товар в корзину"""
    result = add_to_cart(db, CURRENT_USER_ID, item)
    return {"message": "Товар добавлен в корзину", "cart_item_id": result.id}

@router.get("/", response_model=CartResponse)
def view_cart(db: Session = Depends(get_db)):
    """Посмотреть содержимое корзины"""
    return get_cart(db, CURRENT_USER_ID)

@router.post("/checkout", response_model=OrderResponse)
def checkout(db: Session = Depends(get_db)):
    """Оформить заказ (корзина -> заказ)"""
    order = create_order_from_cart(db, CURRENT_USER_ID)
    if not order:
        raise HTTPException(status_code=400, detail="Корзина пуста")
    return order