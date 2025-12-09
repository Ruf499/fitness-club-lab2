from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timedelta

db = SQLAlchemy()

def init_db(app):
    """Инициализация базы данных"""
    with app.app_context():
        from models import Client, Membership  # Импорт ВНУТРИ функции!
        db.create_all()
        # Добавляем тестовые данные, если таблицы пустые
        if not Client.query.first():
            init_sample_data()

def init_sample_data():
    """Инициализация тестовых данных"""
    from models import Client, Membership  # Импорт ВНУТРИ функции!
    
    # Создаем абонементы
    memberships = [
        Membership(
            name="Месячный",
            price=3000,
            duration_days=30,
            description="Доступ на 30 дней"
        ),
        Membership(
            name="Квартальный",
            price=8000,
            duration_days=90,
            description="Доступ на 90 дней"
        ),
        Membership(
            name="Годовой",
            price=25000,
            duration_days=365,
            description="Доступ на 365 дней"
        )
    ]
    
    for membership in memberships:
        db.session.add(membership)
    
    db.session.commit()
    
    # Создаем клиентов
    clients = [
        Client(
            name="Иван Иванов",
            email="ivan@example.com",
            phone="+79161234567",
            join_date=datetime.now() - timedelta(days=10),
            membership_id=1
        ),
        Client(
            name="Мария Петрова",
            email="maria@example.com",
            phone="+79162345678",
            join_date=datetime.now() - timedelta(days=25),
            membership_id=2
        ),
        Client(
            name="Алексей Сидоров",
            email="alex@example.com",
            phone="+79163456789",
            join_date=datetime.now() - timedelta(days=5)
        )
    ]
    
    for client in clients:
        db.session.add(client)
    
    db.session.commit()
    print("✅ Тестовые данные добавлены в базу")