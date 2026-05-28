from database import SessionLocal
from models import Category, Product, User, Cart

db = SessionLocal()

# Создаем тестового пользователя
user = User(email="test@example.com", full_name="Тестовый Пользователь")
db.add(user)
db.commit()


electronics = Category(name="Электроника")
db.add_all([electronics])
db.commit()

# Создаем товары
products = [
    Product(name="iPhone 15", price=79900, description="Новый iPhone", stock_quantity=10, category_id=electronics.id, image_url="https://applestore72.ru/upload/iblock/10d/3rjihcu20u9g8sls4agdicun26fmp20r.jpg"),
    Product(name="MacBook Pro", price=149900, description="Мощный ноутбук", stock_quantity=5, category_id=electronics.id, image_url="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZaCT9HlGAsaZDa2C27BREjKjYWYt3OqLVrg&s"),
    Product(name="Apple Watch Ultra 2", price=30000, description="Современные часы", stock_quantity=50, category_id=electronics.id, image_url="https://static.insales-cdn.com/images/products/1/2029/908298221/large_Apple-Watch-Ultra-2-Bl-49mm-Ocean-Band-Black.webp"),
]

db.add_all(products)
db.commit()

print("Тестовые данные добавлены!")