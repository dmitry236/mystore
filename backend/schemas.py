from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

# === Схемы для товаров ===
class ProductBase(BaseModel):
    name: str
    price: float
    description: Optional[str] = None
    image_url: Optional[str] = None

class ProductCreate(ProductBase):
    category_id: int
    stock_quantity: int = 0

class ProductResponse(ProductBase):
    id: int
    stock_quantity: int
    is_available: bool
    category_id: int
    
    class Config:
        from_attributes = True 

# === Схемы для категорий ===
class CategoryResponse(BaseModel):
    id: int
    name: str
    
    class Config:
        from_attributes = True

# === Схемы для корзины ===
class CartItemCreate(BaseModel):
    product_id: int
    quantity: int = 1

class CartItemResponse(BaseModel):
    id: int
    product_id: int
    product_name: str
    product_price: float
    quantity: int
    subtotal: float
    
    class Config:
        from_attributes = True

class CartResponse(BaseModel):
    items: List[CartItemResponse]
    total: float

# === Схемы для заказов ===
class OrderItemResponse(BaseModel):
    product_id: int
    product_name: str
    quantity: int
    price_at_purchase: float
    subtotal: float

class OrderResponse(BaseModel):
    id: int
    order_date: datetime
    status: str
    total_amount: float
    items: List[OrderItemResponse]