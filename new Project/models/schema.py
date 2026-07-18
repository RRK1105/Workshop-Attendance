from . import db

class Participant(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    reg_no = db.Column(db.String(50), unique=True, nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    department = db.Column(db.String(100))
    year = db.Column(db.String(20))
    college = db.Column(db.String(150))
    phone = db.Column(db.String(20), nullable=False)
    email = db.Column(db.String(120))
    
    # Integrated attendance
    day1_present = db.Column(db.Boolean, default=False)
    day2_present = db.Column(db.Boolean, default=False)

    def to_dict(self):
        return {
            'id': self.id,
            'reg_no': self.reg_no,
            'full_name': self.full_name,
            'department': self.department,
            'year': self.year,
            'college': self.college,
            'phone': self.phone,
            'email': self.email,
            'day1_present': self.day1_present,
            'day2_present': self.day2_present
        }
