from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import uuid
from database import get_db
import models, schemas, auth

router = APIRouter(prefix="/api/certificates", tags=["Certificates"])


def _gen_cert_number() -> str:
    return f"NAMA-{uuid.uuid4().hex[:8].upper()}"


@router.get("/my", response_model=List[schemas.CertificateResponse])
def my_certificates(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    certs = db.query(models.Certificate).filter(
        models.Certificate.user_id == current_user.id
    ).all()
    return certs


@router.post("/issue/{course_id}", response_model=schemas.CertificateResponse)
def issue_certificate(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    # Check if already has certificate
    existing = db.query(models.Certificate).filter(
        models.Certificate.user_id == current_user.id,
        models.Certificate.course_id == course_id
    ).first()
    if existing:
        return existing

    # Check enrollment completion
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course_id
    ).first()
    if not enrollment:
        raise HTTPException(status_code=404, detail="Not enrolled in this course")

    # Check if passed assessment
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    assessments = db.query(models.Assessment).filter(
        models.Assessment.course_id == course_id,
        models.Assessment.is_active == True
    ).all()

    if assessments:
        for assessment in assessments:
            passed_attempt = db.query(models.AssessmentAttempt).filter(
                models.AssessmentAttempt.user_id == current_user.id,
                models.AssessmentAttempt.assessment_id == assessment.id,
                models.AssessmentAttempt.passed == True
            ).first()
            if not passed_attempt:
                raise HTTPException(
                    status_code=400,
                    detail=f"Must pass assessment '{assessment.title}' to earn certificate"
                )

    cert_number = _gen_cert_number()
    # Ensure uniqueness
    while db.query(models.Certificate).filter(
        models.Certificate.certificate_number == cert_number
    ).first():
        cert_number = _gen_cert_number()

    cert = models.Certificate(
        user_id=current_user.id,
        course_id=course_id,
        certificate_number=cert_number
    )
    db.add(cert)
    db.commit()
    db.refresh(cert)
    return cert


@router.get("/verify/{cert_number}", response_model=schemas.CertificateResponse)
def verify_certificate(cert_number: str, db: Session = Depends(get_db)):
    cert = db.query(models.Certificate).filter(
        models.Certificate.certificate_number == cert_number
    ).first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found or invalid")
    return cert


@router.get("/{cert_id}", response_model=schemas.CertificateResponse)
def get_certificate(cert_id: int, db: Session = Depends(get_db)):
    cert = db.query(models.Certificate).filter(models.Certificate.id == cert_id).first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found")
    return cert
