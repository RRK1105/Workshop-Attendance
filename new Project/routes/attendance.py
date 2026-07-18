from flask import Blueprint, render_template, request, jsonify
from models.schema import Participant
from models import db

attendance_bp = Blueprint('attendance', __name__)

@attendance_bp.route('/day1')
def day1():
    return render_template('day1.html')

@attendance_bp.route('/day2')
def day2():
    return render_template('day2.html')

@attendance_bp.route('/api/attendance/<string:day>/<int:id>', methods=['PUT'])
def mark_attendance(day, id):
    data = request.json
    participant = Participant.query.get_or_404(id)
    
    if day == 'day1':
        participant.day1_present = data.get('present', False)
    elif day == 'day2':
        participant.day2_present = data.get('present', False)
    else:
        return jsonify({'success': False, 'message': 'Invalid day'}), 400
        
    db.session.commit()
    return jsonify({'success': True, 'participant': participant.to_dict()})

@attendance_bp.route('/api/attendance/bulk/<string:day>', methods=['PUT'])
def bulk_mark_attendance(day):
    data = request.json
    present = data.get('present', False)
    
    participants = Participant.query.all()
    for p in participants:
        if day == 'day1':
            p.day1_present = present
        elif day == 'day2':
            p.day2_present = present
            
    db.session.commit()
    return jsonify({'success': True})
