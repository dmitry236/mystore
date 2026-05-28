from sqlalchemy.orm import Session
from models import Product, Cart, CartItem, Order, OrderItem
from schemas import CartItemCreate

# === Товары ===
def get_products(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Product).filter(Product.is_available == True).offset(skip).limit(limit).all()

def get_product(db: Session, product_id: int):
    return db.query(Product).filter(Product.id == product_id).first()

# === Корзина ===
def get_or_create_cart(db: Session, user_id: int):
    cart = db.query(Cart).filter(Cart.user_id == user_id).first()
    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        db.commit()
        db.refresh(cart)
    return cart

def add_to_cart(db: Session, user_id: int, item: CartItemCreate):
    cart = get_or_create_cart(db, user_id)
    
    # Проверяем, есть ли уже этот товар в корзине
    cart_item = db.query(CartItem).filter(
        CartItem.cart_id == cart.id,
        CartItem.product_id == item.product_id
    ).first()
    
    if cart_item:
        cart_item.quantity += item.quantity
    else:
        cart_item = CartItem(
            cart_id=cart.id,
            product_id=item.product_id,
            quantity=item.quantity
        )
        db.add(cart_item)
    
    db.commit()
    db.refresh(cart_item)
    return cart_item

def get_cart(db: Session, user_id: int):
    cart = get_or_create_cart(db, user_id)
    result = []
    total = 0
    
    for item in cart.items:
        subtotal = item.product.price * item.quantity
        total += subtotal
        result.append({
            "id": item.id,
            "product_id": item.product.id,
            "product_name": item.product.name,
            "product_price": item.product.price,
            "quantity": item.quantity,
            "subtotal": subtotal
        })
    
    return {"items": result, "total": total}

def clear_cart(db: Session, user_id: int):
    cart = get_or_create_cart(db, user_id)
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    db.commit()

# === Заказы ===
def create_order_from_cart(db: Session, user_id: int):
    cart_data = get_cart(db, user_id)
    if not cart_data["items"]:
        return None
    
    total = cart_data["total"]
    
    # Создаем заказ
    order = Order(user_id=user_id, total_amount=total, status="new")
    db.add(order)
    db.commit()
    db.refresh(order)
    
    # Переносим товары из корзины в заказ
    cart = get_or_create_cart(db, user_id)
    for item in cart.items:
        order_item = OrderItem(
            order_id=order.id,
            product_id=item.product_id,
            quantity=item.quantity,
            price_at_purchase=item.product.price
        )
        db.add(order_item)
    
    # Очищаем корзину
    clear_cart(db, user_id)
    
    db.commit()
    return order