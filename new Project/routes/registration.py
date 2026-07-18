from flask import Blueprint, render_template, request, jsonify
from models.schema import Participant
from models import db
import sqlalchemy.exc

registration_bp = Blueprint('registration', __name__)

@registration_bp.route('/registration')
def index():
    return render_template('registration.html')

@registration_bp.route('/api/participants', methods=['GET'])
def get_participants():
    participants = Participant.query.all()
    return jsonify([p.to_dict() for p in participants])

@registration_bp.route('/api/participants', methods=['POST'])
def add_participant():
    data = request.json
    try:
        new_participant = Participant(
            reg_no=data['reg_no'],
            full_name=data['full_name'],
            department=data.get('department'),
            year=data.get('year'),
            college=data.get('college'),
            phone=data['phone'],
            email=data.get('email')
        )
        db.session.add(new_participant)
        db.session.commit()
        return jsonify({'success': True, 'participant': new_participant.to_dict()}), 201
    except sqlalchemy.exc.IntegrityError:
        db.session.rollback()
        return jsonify({'success': False, 'message': 'Registration number must be unique'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500

@registration_bp.route('/api/participants/<int:id>', methods=['PUT'])
def edit_participant(id):
    data = request.json
    participant = Participant.query.get_or_404(id)
    
    try:
        if 'reg_no' in data: participant.reg_no = data['reg_no']
        if 'full_name' in data: participant.full_name = data['full_name']
        if 'department' in data: participant.department = data['department']
        if 'year' in data: participant.year = data['year']
        if 'college' in data: participant.college = data['college']
        if 'phone' in data: participant.phone = data['phone']
        if 'email' in data: participant.email = data['email']
        
        db.session.commit()
        return jsonify({'success': True, 'participant': participant.to_dict()})
    except sqlalchemy.exc.IntegrityError:
        db.session.rollback()
        return jsonify({'success': False, 'message': 'Registration number must be unique'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500

@registration_bp.route('/api/participants/<int:id>', methods=['DELETE'])
def delete_participant(id):
    participant = Participant.query.get_or_404(id)
    try:
        db.session.delete(participant)
        db.session.commit()
        return jsonify({'success': True})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
