from flask import Blueprint, request, jsonify
from database import db
from models import Membership

memberships_bp = Blueprint('memberships', __name__, url_prefix='/api/memberships')

@memberships_bp.route('', methods=['GET'])
def get_memberships():
    """Получить все абонементы"""
    memberships = Membership.query.all()
    return jsonify([membership.to_dict() for membership in memberships])

@memberships_bp.route('/<int:membership_id>', methods=['GET'])
def get_membership(membership_id):
    """Получить абонемент по ID"""
    membership = Membership.query.get_or_404(membership_id)
    return jsonify(membership.to_dict())

@memberships_bp.route('', methods=['POST'])
def create_membership():
    """Создать новый абонемент"""
    data = request.get_json()
    
    # Проверка обязательных полей
    required_fields = ['name', 'price', 'duration_days']
    for field in required_fields:
        if field not in data:
            return jsonify({'error': f'Поле {field} обязательно'}), 400
    
    # Создание абонемента
    membership = Membership(
        name=data['name'],
        price=data['price'],
        duration_days=data['duration_days'],
        description=data.get('description', '')
    )
    
    db.session.add(membership)
    db.session.commit()
    
    return jsonify(membership.to_dict()), 201

@memberships_bp.route('/<int:membership_id>', methods=['PUT'])
def update_membership(membership_id):
    """Обновить данные абонемента"""
    membership = Membership.query.get_or_404(membership_id)
    data = request.get_json()
    
    # Обновление полей
    if 'name' in data:
        membership.name = data['name']
    if 'price' in data:
        membership.price = data['price']
    if 'duration_days' in data:
        membership.duration_days = data['duration_days']
    if 'description' in data:
        membership.description = data['description']
    
    db.session.commit()
    return jsonify(membership.to_dict())

@memberships_bp.route('/<int:membership_id>', methods=['DELETE'])
def delete_membership(membership_id):
    """Удалить абонемент"""
    membership = Membership.query.get_or_404(membership_id)
    db.session.delete(membership)
    db.session.commit()
    return '', 204