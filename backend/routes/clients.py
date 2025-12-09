from flask import Blueprint, request, jsonify
from database import db
from models import Client
from datetime import datetime

clients_bp = Blueprint('clients', __name__, url_prefix='/api/clients')

@clients_bp.route('', methods=['GET'])
def get_clients():
    """Получить всех клиентов"""
    clients = Client.query.all()
    return jsonify([client.to_dict() for client in clients])

@clients_bp.route('/<int:client_id>', methods=['GET'])
def get_client(client_id):
    """Получить клиента по ID"""
    client = Client.query.get_or_404(client_id)
    return jsonify(client.to_dict())

@clients_bp.route('', methods=['POST'])
def create_client():
    """Создать нового клиента"""
    data = request.get_json()
    
    # Проверка обязательных полей
    required_fields = ['name', 'email', 'phone']
    for field in required_fields:
        if field not in data:
            return jsonify({'error': f'Поле {field} обязательно'}), 400
    
    # Проверка уникальности email
    if Client.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Клиент с таким email уже существует'}), 400
    
    # Создание клиента
    client = Client(
        name=data['name'],
        email=data['email'],
        phone=data['phone'],
        join_date=datetime.fromisoformat(data.get('join_date')) if data.get('join_date') else datetime.utcnow(),
        membership_id=data.get('membership_id')
    )
    
    db.session.add(client)
    db.session.commit()
    
    return jsonify(client.to_dict()), 201

@clients_bp.route('/<int:client_id>', methods=['PUT'])
def update_client(client_id):
    """Обновить данные клиента"""
    client = Client.query.get_or_404(client_id)
    data = request.get_json()
    
    # Обновление полей
    if 'name' in data:
        client.name = data['name']
    if 'email' in data:
        # Проверка уникальности email (если изменился)
        if data['email'] != client.email and Client.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'Клиент с таким email уже существует'}), 400
        client.email = data['email']
    if 'phone' in data:
        client.phone = data['phone']
    if 'join_date' in data:
        client.join_date = datetime.fromisoformat(data['join_date'])
    if 'membership_id' in data:
        client.membership_id = data['membership_id']
    
    db.session.commit()
    return jsonify(client.to_dict())

@clients_bp.route('/<int:client_id>', methods=['DELETE'])
def delete_client(client_id):
    """Удалить клиента"""
    client = Client.query.get_or_404(client_id)
    db.session.delete(client)
    db.session.commit()
    return '', 204

@clients_bp.route('/search', methods=['GET'])
def search_clients():
    """Поиск клиентов"""
    query = request.args.get('q', '').lower()
    
    if not query:
        clients = Client.query.all()
    else:
        clients = Client.query.filter(
            db.or_(
                Client.name.ilike(f'%{query}%'),
                Client.email.ilike(f'%{query}%'),
                Client.phone.ilike(f'%{query}%')
            )
        ).all()
    
    return jsonify([client.to_dict() for client in clients])