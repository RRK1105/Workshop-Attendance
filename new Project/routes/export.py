from flask import Blueprint, render_template, Response, make_response
from models.schema import Participant
import csv
import io

export_bp = Blueprint('export', __name__)

@export_bp.route('/report')
def index():
    return render_template('report.html')

@export_bp.route('/export/csv/<string:type>')
def export_csv(type):
    participants = Participant.query.all()
    
    si = io.StringIO()
    cw = csv.writer(si)
    
    if type == 'registration':
        cw.writerow(['ID', 'Registration Number', 'Full Name', 'Department', 'Year', 'College', 'Phone', 'Email'])
        for p in participants:
            cw.writerow([p.id, p.reg_no, p.full_name, p.department, p.year, p.college, p.phone, p.email])
        filename = "registration_list.csv"
            
    elif type == 'attendance':
        cw.writerow(['Register No', 'Name', 'Day 1 Present', 'Day 2 Present', 'Total Days Present'])
        for p in participants:
            total_days = sum([1 for d in [p.day1_present, p.day2_present] if d])
            cw.writerow([p.reg_no, p.full_name, 'Yes' if p.day1_present else 'No', 'Yes' if p.day2_present else 'No', total_days])
        filename = "attendance_report.csv"
    else:
        return "Invalid export type", 400
        
    output = make_response(si.getvalue())
    output.headers["Content-Disposition"] = f"attachment; filename={filename}"
    output.headers["Content-type"] = "text/csv"
    return output
