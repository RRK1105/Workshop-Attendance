from flask import Blueprint, render_template
from models.schema import Participant
from models import db

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/')
def index():
    participants = Participant.query.all()
    total_registered = len(participants)
    
    day1_present_count = sum(1 for p in participants if p.day1_present)
    day2_present_count = sum(1 for p in participants if p.day2_present)
    
    # Calculate attendance percentage (average of day 1 and day 2)
    attendance_percentage = 0
    if total_registered > 0:
        attendance_percentage = round(((day1_present_count + day2_present_count) / (total_registered * 2)) * 100, 1)
        
    return render_template(
        'dashboard.html',
        total_registered=total_registered,
        day1_present=day1_present_count,
        day2_present=day2_present_count,
        attendance_percentage=attendance_percentage
    )
