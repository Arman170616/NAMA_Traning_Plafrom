"""
Run once to populate the database with sample courses, assessments, and job listings.
  python seed_data.py
"""
import sys
from database import SessionLocal, engine, Base
import models
from auth import get_password_hash
import datetime

Base.metadata.create_all(bind=engine)
db = SessionLocal()

# ── Admin user ────────────────────────────────────────────────────────────────
admin = db.query(models.User).filter(models.User.email == "admin@namasupply.om").first()
if not admin:
    admin = models.User(
        email="admin@namasupply.om",
        password_hash=get_password_hash("Admin@1234"),
        first_name="NAMA",
        last_name="Admin",
        role="admin",
    )
    db.add(admin)
    db.commit()
    print("✓ Admin user created: admin@namasupply.om / Admin@1234")

# ── Courses ───────────────────────────────────────────────────────────────────
courses_data = [
    {
        "title": "Electrical Safety and Hazard Prevention",
        "description": "Comprehensive training on electrical safety standards, personal protective equipment, lockout/tagout procedures, and hazard identification in power facilities. Covers Omani regulatory frameworks and international safety standards.",
        "short_description": "Master electrical safety protocols and hazard prevention for power facilities.",
        "category": "Safety",
        "level": "Beginner",
        "duration": 20,
        "instructor": "Eng. Ahmed Al-Rashdi",
        "instructor_bio": "Senior Safety Engineer with 15+ years in NAMA Supply. Certified electrical safety trainer.",
        "thumbnail_url": "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800",
        "is_featured": True,
        "tags": ["safety", "hazard", "PPE", "lockout"],
        "modules": [
            {"title": "Introduction to Electrical Hazards", "description": "Understanding electrical risks in power environments", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 1, "duration": 45},
            {"title": "Personal Protective Equipment (PPE)", "description": "Selection and use of proper PPE for electrical work", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 2, "duration": 40},
            {"title": "Lockout/Tagout Procedures", "description": "Energy control procedures to prevent accidental energization", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 3, "duration": 50},
            {"title": "Arc Flash and Electrical Burns", "description": "Understanding arc flash risks and prevention measures", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 4, "duration": 35},
            {"title": "Emergency Response Procedures", "description": "Actions to take during electrical emergencies", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 5, "duration": 30},
        ],
        "assessment": {
            "title": "Electrical Safety Certification Exam",
            "description": "Demonstrate your knowledge of electrical safety standards and hazard prevention",
            "passing_score": 75.0,
            "time_limit": 60,
            "questions": [
                {"question_text": "What does LOTO stand for in electrical safety?", "question_type": "multiple_choice", "options": ["Lockout/Tagout", "Light Out/Turn Off", "Load/Transfer Operation", "Line Out/Tag On"], "correct_answer": "Lockout/Tagout", "explanation": "LOTO (Lockout/Tagout) is an energy control procedure used to prevent accidental energization.", "points": 2.0, "order": 1},
                {"question_text": "Which PPE is mandatory when working near energized electrical equipment above 50V?", "question_type": "multiple_choice", "options": ["Safety glasses only", "Insulated gloves and arc flash suit", "Hard hat only", "Steel-toed boots"], "correct_answer": "Insulated gloves and arc flash suit", "explanation": "Work near energized equipment requires both insulated gloves and arc flash protection.", "points": 2.0, "order": 2},
                {"question_text": "Arc flash can generate temperatures exceeding 35,000°F.", "question_type": "true_false", "options": ["True", "False"], "correct_answer": "True", "explanation": "Arc flash can generate extreme heat, making proper PPE essential.", "points": 1.0, "order": 3},
                {"question_text": "What is the minimum safe approach distance for an unqualified worker to a 15kV line?", "question_type": "multiple_choice", "options": ["1 foot", "3 feet", "10 feet", "15 feet"], "correct_answer": "10 feet", "explanation": "Unqualified workers must maintain at least 10 feet from 15kV lines.", "points": 2.0, "order": 4},
                {"question_text": "Before starting electrical work, you must always verify the circuit is de-energized using a:", "question_type": "multiple_choice", "options": ["Voltage tester", "Screwdriver", "Multimeter only", "Both a voltage tester and verify zero energy"], "correct_answer": "Both a voltage tester and verify zero energy", "explanation": "Always verify de-energization with a voltage tester AND confirm zero energy state.", "points": 2.0, "order": 5},
            ]
        }
    },
    {
        "title": "Power Distribution Systems",
        "description": "Deep dive into the architecture, operation, and maintenance of power distribution networks. Learn about substations, transformers, switchgear, and distribution automation in the Omani grid context.",
        "short_description": "Understand and manage modern power distribution networks from substation to consumer.",
        "category": "Technical",
        "level": "Intermediate",
        "duration": 35,
        "instructor": "Dr. Khalid Al-Balushi",
        "instructor_bio": "PhD in Electrical Engineering. 20 years with NAMA Supply managing distribution networks.",
        "thumbnail_url": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
        "is_featured": True,
        "tags": ["distribution", "substations", "transformers", "grid"],
        "modules": [
            {"title": "Power Distribution Fundamentals", "description": "Core concepts of power distribution systems", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 1, "duration": 60},
            {"title": "Substation Design and Operation", "description": "How substations work and their role in distribution", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 2, "duration": 75},
            {"title": "Transformers: Types and Maintenance", "description": "Transformer theory, types, and maintenance procedures", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 3, "duration": 70},
            {"title": "Switchgear and Protection Systems", "description": "Circuit breakers, relays, and protection coordination", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 4, "duration": 65},
            {"title": "Distribution Automation", "description": "SCADA integration and smart distribution", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 5, "duration": 55},
            {"title": "Fault Analysis and Restoration", "description": "Identifying faults and restoring power quickly", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 6, "duration": 50},
        ],
        "assessment": {
            "title": "Power Distribution Systems Exam",
            "description": "Test your understanding of power distribution architecture and operations",
            "passing_score": 70.0,
            "time_limit": 90,
            "questions": [
                {"question_text": "What is the primary purpose of a step-down transformer in a distribution system?", "question_type": "multiple_choice", "options": ["Increase voltage for transmission", "Reduce voltage to safe consumer levels", "Store electrical energy", "Measure power consumption"], "correct_answer": "Reduce voltage to safe consumer levels", "explanation": "Step-down transformers reduce high transmission voltages to safe levels for consumers.", "points": 2.0, "order": 1},
                {"question_text": "In Oman's distribution network, the standard low-voltage supply is 415V three-phase.", "question_type": "true_false", "options": ["True", "False"], "correct_answer": "True", "explanation": "Oman uses 415V (line-to-line) / 240V (line-to-neutral) for LV distribution.", "points": 1.0, "order": 2},
                {"question_text": "What does SCADA stand for?", "question_type": "multiple_choice", "options": ["Supervisory Control and Data Acquisition", "System Control and Digital Analysis", "Supply Chain and Distribution Automation", "Substation Control and Data Administration"], "correct_answer": "Supervisory Control and Data Acquisition", "explanation": "SCADA is used to monitor and control power distribution systems remotely.", "points": 2.0, "order": 3},
                {"question_text": "Which protection relay responds to overcurrent conditions?", "question_type": "multiple_choice", "options": ["Differential relay", "Overcurrent relay (OCR)", "Distance relay", "Voltage relay"], "correct_answer": "Overcurrent relay (OCR)", "explanation": "Overcurrent relays detect excess current flow and trigger circuit breaker operation.", "points": 2.0, "order": 4},
                {"question_text": "Distribution automation systems can automatically isolate faults and restore power without human intervention.", "question_type": "true_false", "options": ["True", "False"], "correct_answer": "True", "explanation": "Modern distribution automation uses self-healing features for faster restoration.", "points": 1.0, "order": 5},
            ]
        }
    },
    {
        "title": "Renewable Energy Fundamentals",
        "description": "Explore solar PV, wind energy, and energy storage technologies. Understand Oman's renewable energy strategy, integration challenges, and opportunities in the growing clean energy sector.",
        "short_description": "Explore solar, wind, and storage technologies shaping Oman's clean energy future.",
        "category": "Renewable Energy",
        "level": "Beginner",
        "duration": 25,
        "instructor": "Eng. Fatima Al-Mawali",
        "instructor_bio": "Renewable Energy Specialist with expertise in solar PV and wind integration. MSc from Sultan Qaboos University.",
        "thumbnail_url": "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800",
        "is_featured": True,
        "tags": ["solar", "wind", "renewable", "green energy", "storage"],
        "modules": [
            {"title": "Oman's Energy Vision 2040", "description": "Renewable energy targets and national strategy", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 1, "duration": 40},
            {"title": "Solar PV Technology", "description": "How solar panels work and system design", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 2, "duration": 55},
            {"title": "Wind Energy Systems", "description": "Wind turbine types and wind resource assessment", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 3, "duration": 50},
            {"title": "Energy Storage Technologies", "description": "Batteries, pumped hydro, and grid-scale storage", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 4, "duration": 45},
            {"title": "Grid Integration of Renewables", "description": "Challenges and solutions for renewable grid integration", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 5, "duration": 40},
        ],
        "assessment": {
            "title": "Renewable Energy Fundamentals Exam",
            "description": "Assess your knowledge of renewable energy technologies and Oman's clean energy agenda",
            "passing_score": 70.0,
            "time_limit": 60,
            "questions": [
                {"question_text": "Oman's Vision 2040 targets what percentage of electricity from renewables?", "question_type": "multiple_choice", "options": ["10%", "20%", "30%", "50%"], "correct_answer": "30%", "explanation": "Oman targets 30% renewable electricity by 2030 under Vision 2040.", "points": 2.0, "order": 1},
                {"question_text": "What does MPPT stand for in solar PV systems?", "question_type": "multiple_choice", "options": ["Maximum Power Point Tracking", "Minimum Panel Power Transfer", "Multi-Phase Power Transmission", "Maximum Photon Production Technology"], "correct_answer": "Maximum Power Point Tracking", "explanation": "MPPT optimizes the power output from solar panels under varying conditions.", "points": 2.0, "order": 2},
                {"question_text": "Wind turbines can operate at 100% capacity factor.", "question_type": "true_false", "options": ["True", "False"], "correct_answer": "False", "explanation": "Wind turbines typically achieve 25-45% capacity factor depending on location.", "points": 1.0, "order": 3},
                {"question_text": "Which type of solar cell currently has the highest commercial efficiency?", "question_type": "multiple_choice", "options": ["Amorphous silicon", "Monocrystalline silicon", "Polycrystalline silicon", "Organic PV"], "correct_answer": "Monocrystalline silicon", "explanation": "Monocrystalline silicon cells achieve the highest efficiency among commercial panels.", "points": 2.0, "order": 4},
                {"question_text": "Energy storage systems help manage the intermittency of renewable energy sources.", "question_type": "true_false", "options": ["True", "False"], "correct_answer": "True", "explanation": "Storage systems store excess energy and release it when generation is low.", "points": 1.0, "order": 5},
            ]
        }
    },
    {
        "title": "Smart Grid Technology",
        "description": "Advanced training on smart grid infrastructure, IoT sensors, advanced metering infrastructure (AMI), demand response systems, and cybersecurity in modern power grids.",
        "short_description": "Master the technologies driving intelligent, self-healing power grids.",
        "category": "Technology",
        "level": "Advanced",
        "duration": 40,
        "instructor": "Dr. Mohammed Al-Habsi",
        "instructor_bio": "Smart Grid researcher and consultant. Former IEEE Smart Grid Technical Committee member.",
        "thumbnail_url": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800",
        "is_featured": False,
        "tags": ["smart grid", "IoT", "AMI", "cybersecurity", "demand response"],
        "modules": [
            {"title": "Smart Grid Architecture", "description": "Components and design of smart grid infrastructure", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 1, "duration": 70},
            {"title": "Advanced Metering Infrastructure (AMI)", "description": "Smart meters, data collection, and analytics", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 2, "duration": 65},
            {"title": "IoT in Power Systems", "description": "Sensors, connectivity, and edge computing", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 3, "duration": 60},
            {"title": "Demand Response Systems", "description": "Managing consumer demand for grid stability", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 4, "duration": 55},
            {"title": "Grid Cybersecurity", "description": "Protecting smart grid infrastructure from cyber threats", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 5, "duration": 75},
        ],
        "assessment": {
            "title": "Smart Grid Technology Exam",
            "description": "Test your knowledge of smart grid systems and technologies",
            "passing_score": 75.0,
            "time_limit": 90,
            "questions": [
                {"question_text": "What is the primary benefit of two-way communication in AMI systems?", "question_type": "multiple_choice", "options": ["Reduced billing errors only", "Real-time energy monitoring and remote disconnection", "Faster meter reading by staff", "Better equipment maintenance"], "correct_answer": "Real-time energy monitoring and remote disconnection", "explanation": "AMI enables two-way communication for real-time monitoring, remote control, and dynamic pricing.", "points": 2.0, "order": 1},
                {"question_text": "Smart grids can self-heal after faults by automatically rerouting power.", "question_type": "true_false", "options": ["True", "False"], "correct_answer": "True", "explanation": "Self-healing is a key feature of smart grids, enabling faster outage restoration.", "points": 1.0, "order": 2},
                {"question_text": "Which protocol is commonly used for smart grid communication?", "question_type": "multiple_choice", "options": ["HTTP only", "DNP3 and IEC 61850", "Bluetooth only", "WiFi 802.11"], "correct_answer": "DNP3 and IEC 61850", "explanation": "DNP3 and IEC 61850 are industry-standard protocols for utility communication.", "points": 2.0, "order": 3},
            ]
        }
    },
    {
        "title": "Energy Management and Efficiency",
        "description": "Learn energy auditing, ISO 50001 energy management systems, power quality, demand-side management, and strategies to reduce energy costs in industrial and commercial facilities.",
        "short_description": "Optimize energy use and reduce costs through proven management techniques.",
        "category": "Management",
        "level": "Intermediate",
        "duration": 30,
        "instructor": "Eng. Sara Al-Zadjali",
        "instructor_bio": "Certified Energy Auditor (CEA) and energy efficiency consultant for commercial and industrial sectors.",
        "thumbnail_url": "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800",
        "is_featured": False,
        "tags": ["energy audit", "ISO 50001", "efficiency", "demand management"],
        "modules": [
            {"title": "Energy Auditing Fundamentals", "description": "How to conduct comprehensive energy audits", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 1, "duration": 55},
            {"title": "ISO 50001 Energy Management", "description": "Implementing energy management systems", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 2, "duration": 60},
            {"title": "Power Quality Analysis", "description": "Identifying and correcting power quality issues", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 3, "duration": 50},
            {"title": "Demand-Side Management", "description": "Strategies to optimize energy consumption patterns", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 4, "duration": 45},
        ],
        "assessment": {
            "title": "Energy Management Certification Exam",
            "description": "Demonstrate energy auditing and management competency",
            "passing_score": 70.0,
            "time_limit": 75,
            "questions": [
                {"question_text": "What is the first step in conducting an energy audit?", "question_type": "multiple_choice", "options": ["Installing new equipment", "Collecting baseline energy data", "Contacting equipment suppliers", "Reducing staff hours"], "correct_answer": "Collecting baseline energy data", "explanation": "An energy audit begins with establishing a baseline by collecting historical energy consumption data.", "points": 2.0, "order": 1},
                {"question_text": "ISO 50001 is an international standard for what?", "question_type": "multiple_choice", "options": ["Electrical safety", "Energy management systems", "Environmental management", "Quality management"], "correct_answer": "Energy management systems", "explanation": "ISO 50001 provides a framework for energy management systems to improve energy performance.", "points": 2.0, "order": 2},
                {"question_text": "Power factor correction can significantly reduce electricity bills for industrial users.", "question_type": "true_false", "options": ["True", "False"], "correct_answer": "True", "explanation": "Improving power factor reduces reactive power charges and improves system efficiency.", "points": 1.0, "order": 3},
            ]
        }
    },
    {
        "title": "High Voltage Equipment Operation",
        "description": "Specialized training for operating and maintaining high voltage equipment including HV cables, switchgear, circuit breakers, and surge protection devices. Includes practical scenarios from Oman's HV network.",
        "short_description": "Operate high voltage equipment safely and efficiently in real-world power networks.",
        "category": "Technical",
        "level": "Advanced",
        "duration": 45,
        "instructor": "Eng. Yusuf Al-Sinawi",
        "instructor_bio": "HV Operations Expert with 18 years managing 132kV and 33kV networks in Muscat and Al-Batinah regions.",
        "thumbnail_url": "https://images.unsplash.com/photo-1542744095-291d1f67b221?w=800",
        "is_featured": False,
        "tags": ["high voltage", "HV cables", "circuit breakers", "switchgear"],
        "modules": [
            {"title": "HV System Overview", "description": "High voltage network architecture in Oman", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 1, "duration": 80},
            {"title": "HV Cable Systems", "description": "Types, installation, and testing of HV cables", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 2, "duration": 75},
            {"title": "HV Circuit Breakers", "description": "Operation and maintenance of HV breakers", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 3, "duration": 70},
            {"title": "Surge and Overvoltage Protection", "description": "Protection systems against voltage surges", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 4, "duration": 60},
            {"title": "HV Testing Procedures", "description": "Commissioning and routine testing of HV equipment", "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ", "order": 5, "duration": 65},
        ],
        "assessment": {
            "title": "High Voltage Operations Certification",
            "description": "Assess competency in HV equipment operation and safety",
            "passing_score": 80.0,
            "time_limit": 90,
            "questions": [
                {"question_text": "What is the minimum voltage classified as 'high voltage' in IEC standards?", "question_type": "multiple_choice", "options": ["240V", "1000V (1kV)", "11kV", "33kV"], "correct_answer": "1000V (1kV)", "explanation": "IEC defines high voltage as above 1000V AC or 1500V DC.", "points": 2.0, "order": 1},
                {"question_text": "SF6 (sulphur hexafluoride) is commonly used in HV circuit breakers as an insulating medium.", "question_type": "true_false", "options": ["True", "False"], "correct_answer": "True", "explanation": "SF6 has excellent insulating and arc-quenching properties, making it ideal for HV breakers.", "points": 1.0, "order": 2},
                {"question_text": "Which test verifies the integrity of cable insulation before commissioning?", "question_type": "multiple_choice", "options": ["Load flow test", "High potential (hipot) test", "Short circuit test", "Power factor test"], "correct_answer": "High potential (hipot) test", "explanation": "The hipot test applies elevated voltage to verify cable insulation integrity.", "points": 2.0, "order": 3},
            ]
        }
    },
]

# ── Job Opportunities ─────────────────────────────────────────────────────────
jobs_data = [
    {
        "title": "Distribution Network Engineer",
        "description": "Join NAMA Supply's Distribution Operations team to plan, operate, and maintain the 33kV and 11kV distribution network across Muscat Governorate. You will coordinate with field teams, manage outage planning, and drive network reliability improvements.",
        "requirements": ["Bachelor's degree in Electrical Engineering", "Minimum 3 years distribution network experience", "NAMA Supply Electrical Safety Certificate", "Power Distribution Systems course completion", "Valid Omani driving license"],
        "qualifications": ["GCC Power Grid experience preferred", "SCADA system familiarity", "AutoCAD/GIS tools knowledge"],
        "location": "Muscat, Oman",
        "job_type": "full_time",
        "department": "Distribution Operations",
        "salary_range": "OMR 800 – 1,200/month",
        "deadline": datetime.datetime(2026, 6, 30),
        "required_certificate": None,
    },
    {
        "title": "Substation Maintenance Technician",
        "description": "Responsible for preventive and corrective maintenance of primary equipment in 132/33kV substations including transformers, circuit breakers, and protection systems. Works under the supervision of substation engineers.",
        "requirements": ["Diploma or Bachelor's in Electrical Engineering", "High Voltage Equipment Operation certificate", "2+ years substation maintenance experience", "Shift work availability"],
        "qualifications": ["Experience with ABB/Siemens/Alstom equipment", "Protection relay testing skills"],
        "location": "Al-Batinah, Oman",
        "job_type": "full_time",
        "department": "Substation Maintenance",
        "salary_range": "OMR 600 – 900/month",
        "deadline": datetime.datetime(2026, 5, 31),
        "required_certificate": None,
    },
    {
        "title": "Renewable Energy Project Coordinator",
        "description": "Support the development and execution of solar and wind energy projects in Oman. Coordinate with contractors, regulators, and internal teams to ensure timely delivery of renewable energy infrastructure.",
        "requirements": ["Bachelor's degree in Engineering or Project Management", "Renewable Energy Fundamentals certificate", "PMP certification preferred", "3+ years project coordination experience"],
        "qualifications": ["Knowledge of Oman's renewable energy regulations", "Proficiency in MS Project", "Arabic language skills"],
        "location": "Muscat, Oman",
        "job_type": "full_time",
        "department": "Projects & Development",
        "salary_range": "OMR 900 – 1,400/month",
        "deadline": datetime.datetime(2026, 7, 15),
        "required_certificate": None,
    },
    {
        "title": "Energy Efficiency Consultant (Contract)",
        "description": "Conduct energy audits and develop energy-saving recommendations for NAMA Supply's commercial and industrial clients. Deliver audit reports and present findings to stakeholders.",
        "requirements": ["Energy Management and Efficiency certificate", "Certified Energy Auditor (CEA) preferred", "Experience with energy audit software", "Excellent report writing skills"],
        "qualifications": ["ASHRAE Level II Audit experience", "ISO 50001 implementation knowledge"],
        "location": "Muscat / Sohar, Oman",
        "job_type": "contract",
        "department": "Customer Services",
        "salary_range": "OMR 700 – 1,000/month",
        "deadline": datetime.datetime(2026, 5, 15),
        "required_certificate": None,
    },
    {
        "title": "Smart Grid Operations Specialist",
        "description": "Operate and optimize NAMA Supply's Advanced Metering Infrastructure (AMI) and distribution automation systems. Analyze smart meter data to improve grid performance and customer service.",
        "requirements": ["Bachelor's in Electrical Engineering or Information Technology", "Smart Grid Technology course completion", "Experience with SCADA/DMS systems", "Data analytics skills"],
        "qualifications": ["Python/SQL for data analysis", "IoT platform experience", "Cybersecurity awareness training"],
        "location": "Muscat, Oman",
        "job_type": "full_time",
        "department": "Smart Grid Operations",
        "salary_range": "OMR 850 – 1,300/month",
        "deadline": datetime.datetime(2026, 8, 31),
        "required_certificate": None,
    },
    {
        "title": "Electrical Safety Inspector (Part-time)",
        "description": "Conduct safety inspections of electrical installations and equipment across NAMA Supply facilities. Document findings, issue compliance notices, and follow up on corrective actions.",
        "requirements": ["Electrical Safety and Hazard Prevention certificate", "Minimum 5 years electrical field experience", "Knowledge of IEC/Omani electrical codes", "Part-time commitment (3 days/week)"],
        "qualifications": ["Inspection certification", "Experience with electrical audit software"],
        "location": "Various Locations, Oman",
        "job_type": "part_time",
        "department": "Health, Safety & Environment",
        "salary_range": "OMR 400 – 600/month (part-time)",
        "deadline": datetime.datetime(2026, 6, 15),
        "required_certificate": None,
    },
]

# ── Insert courses ─────────────────────────────────────────────────────────────
for cdata in courses_data:
    existing = db.query(models.Course).filter(models.Course.title == cdata["title"]).first()
    if not existing:
        modules = cdata.pop("modules")
        assessment_data = cdata.pop("assessment")

        course = models.Course(**cdata)
        db.add(course)
        db.flush()

        for m in modules:
            module = models.Module(course_id=course.id, **m)
            db.add(module)

        assessment = models.Assessment(
            course_id=course.id,
            title=assessment_data["title"],
            description=assessment_data["description"],
            passing_score=assessment_data["passing_score"],
            time_limit=assessment_data["time_limit"],
        )
        db.add(assessment)
        db.flush()

        for q in assessment_data["questions"]:
            question = models.Question(assessment_id=assessment.id, **q)
            db.add(question)

        db.commit()
        print(f"✓ Course created: {course.title}")

# ── Insert jobs ────────────────────────────────────────────────────────────────
for jdata in jobs_data:
    existing = db.query(models.JobOpportunity).filter(models.JobOpportunity.title == jdata["title"]).first()
    if not existing:
        job = models.JobOpportunity(**jdata)
        db.add(job)
        db.commit()
        print(f"✓ Job created: {job.title}")

db.close()
print("\n✅ Database seeded successfully!")
print("📧 Admin login: admin@namasupply.om")
print("🔑 Admin password: Admin@1234")
