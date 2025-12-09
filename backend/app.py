from flask import Flask, jsonify
from flask_cors import CORS
from database import db, init_db
from models import Client, Membership  # Явный импорт

app = Flask(__name__)

# Конфигурация
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///fitness_club.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'fitness-club-secret-key-2024'

# Инициализация расширений
db.init_app(app)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Простые маршруты для теста
@app.route('/')
def index():
    """Главная страница API"""
    return jsonify({
        'message': 'Fitness Club API',
        'version': '1.0.0',
        'endpoints': {
            'clients': '/api/clients',
            'health': '/api/health'
        }
    })

@app.route('/api/health', methods=['GET'])
def health_check():
    """Проверка работоспособности API"""
    return jsonify({'status': 'healthy', 'timestamp': '2024-01-15T10:30:00Z'})

@app.route('/api/clients', methods=['GET'])
def get_clients():
    """Получить всех клиентов"""
    clients = Client.query.all()
    return jsonify([client.to_dict() for client in clients])

@app.route('/api/clients', methods=['POST'])
def create_client():
    """Создать нового клиента (упрощенно)"""
    from flask import request
    from datetime import datetime
    
    data = request.get_json()
    
    client = Client(
        name=data.get('name', 'Test'),
        email=data.get('email', 'test@test.com'),
        phone=data.get('phone', '+79160000000'),
        join_date=datetime.utcnow(),
        membership_id=data.get('membership_id')
    )
    
    db.session.add(client)
    db.session.commit()
    
    return jsonify(client.to_dict()), 201

@app.route('/api/memberships', methods=['GET'])
def get_memberships():
    """Получить все абонементы"""
    memberships = Membership.query.all()
    return jsonify([membership.to_dict() for membership in memberships])

if __name__ == '__main__':
    # Инициализация базы данных
    init_db(app)
    
    # Запуск сервера
    print("=" * 50)
    print("🚀 Fitness Club API запущен на http://localhost:5000")
    print("📊 Доступные эндпоинты:")
    print("   GET  /                 - информация API")
    print("   GET  /api/health       - проверка здоровья")
    print("   GET  /api/clients      - все клиенты")
    print("   POST /api/clients      - создать клиента")
    print("   GET  /api/memberships  - все абонементы")
    print("=" * 50)
    app.run(debug=True, host='0.0.0.0', port=5000)