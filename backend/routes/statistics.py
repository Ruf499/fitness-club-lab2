from flask import Blueprint, jsonify
from database import db
from models import Client, Membership
from datetime import datetime, timedelta

stats_bp = Blueprint('statistics', __name__, url_prefix='/api/statistics')

@stats_bp.route('', methods=['GET'])
def get_statistics():
    """Получить статистику фитнес-клуба"""
    # Общее количество клиентов
    total_clients = Client.query.count()
    
    # Количество активных абонементов (клиенты с абонементом)
    active_memberships = Client.query.filter(Client.membership_id.isnot(None)).count()
    
    # Общая выручка от абонементов
    total_revenue = 0
    memberships = Membership.query.all()
    for membership in memberships:
        client_count = Client.query.filter_by(membership_id=membership.id).count()
        total_revenue += membership.price * client_count
    
    # Новые клиенты за последний месяц
    month_ago = datetime.utcnow() - timedelta(days=30)
    monthly_clients = Client.query.filter(Client.join_date >= month_ago).count()
    
    # Статистика по типам абонементов
    membership_stats = {}
    for membership in memberships:
        count = Client.query.filter_by(membership_id=membership.id).count()
        membership_stats[membership.name] = {
            'count': count,
            'revenue': membership.price * count
        }
    
    return jsonify({
        'total_clients': total_clients,
        'active_memberships': active_memberships,
        'total_revenue': total_revenue,
        'monthly_clients': monthly_clients,
        'membership_stats': membership_stats,
        'timestamp': datetime.utcnow().isoformat()
    })