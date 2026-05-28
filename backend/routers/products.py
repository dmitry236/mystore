from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from crud import get_products, get_product
from schemas import ProductResponse
from exceptions import ProductNotFoundError, ValidationError

router = APIRouter(prefix="/products", tags=["products"])

@router.get("/", response_model=list[ProductResponse])
def list_products(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Получить список всех товаров"""
    # Валидация параметров
    if skip < 0:
        raise ValidationError(
            message="Параметр skip не может быть отрицательным",
            details={"skip": skip, "min_value": 0}
        )
    if limit < 1 or limit > 200:
        raise ValidationError(
            message="Параметр limit должен быть от 1 до 200",
            details={"limit": limit, "min": 1, "max": 200}
        )
    
    products = get_products(db, skip=skip, limit=limit)
    return products

@router.get("/{product_id}", response_model=ProductResponse)
def get_product_detail(product_id: int, db: Session = Depends(get_db)):
    """Получить детальную информацию о товаре"""
    # Валидация ID
    if product_id <= 0:
        raise ValidationError(
            message="ID товара должен быть положительным числом",
            details={"product_id": product_id}
        )
    
    product = get_product(db, product_id)
    if not product:
        raise ProductNotFoundError(
            message=f"Товар с ID {product_id} не найден",
            details={"product_id": product_id, "requested_id": product_id}
        )
    
    return product