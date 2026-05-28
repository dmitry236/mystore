from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import products, cart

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