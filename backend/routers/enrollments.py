from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from database import get_db
import models, schemas, auth

router = APIRouter(prefix="/api/enrollments", tags=["Enrollments"])


@router.post("/{course_id}", response_model=schemas.EnrollmentResponse, status_code=201)
def enroll(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    course = db.query(models.Course).filter(
        models.Course.id == course_id, models.Course.is_active == True
    ).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    existing = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Already enrolled in this course")

    enrollment = models.Enrollment(user_id=current_user.id, course_id=course_id)
    db.add(enrollment)
    db.flush()

    # Create module progress records
    active_modules = [m for m in course.modules if m.is_active]
    for module in active_modules:
        mp = models.ModuleProgress(enrollment_id=enrollment.id, module_id=module.id)
        db.add(mp)

    db.commit()
    db.refresh(enrollment)
    return enrollment


@router.get("/my", response_model=List[schemas.EnrollmentResponse])
def my_enrollments(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    enrollments = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id
    ).all()
    return enrollments


@router.get("/{course_id}/progress", response_model=schemas.EnrollmentResponse)
def get_progress(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course_id
    ).first()
    if not enrollment:
        raise HTTPException(status_code=404, detail="Not enrolled in this course")
    return enrollment


@router.post("/{course_id}/modules/{module_id}/complete")
def complete_module(
    course_id: int,
    module_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course_id
    ).first()
    if not enrollment:
        raise HTTPException(status_code=404, detail="Not enrolled")

    mp = db.query(models.ModuleProgress).filter(
        models.ModuleProgress.enrollment_id == enrollment.id,
        models.ModuleProgress.module_id == module_id
    ).first()
    if not mp:
        raise HTTPException(status_code=404, detail="Module not found in enrollment")

    if not mp.completed:
        mp.completed = True
        mp.completed_at = datetime.utcnow()
        db.flush()

        # Recalculate progress
        total = db.query(models.ModuleProgress).filter(
            models.ModuleProgress.enrollment_id == enrollment.id
        ).count()
        done = db.query(models.ModuleProgress).filter(
            models.ModuleProgress.enrollment_id == enrollment.id,
            models.ModuleProgress.completed == True
        ).count()

        enrollment.progress = (done / total * 100) if total > 0 else 0
        if enrollment.progress >= 100:
            enrollment.status = "completed"
            enrollment.completed_at = datetime.utcnow()

        db.commit()

    return {"message": "Module marked as complete", "progress": enrollment.progress}


@router.get("/{course_id}/modules/progress")
def module_progress(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course_id
    ).first()
    if not enrollment:
        raise HTTPException(status_code=404, detail="Not enrolled")

    progress = db.query(models.ModuleProgress).filter(
        models.ModuleProgress.enrollment_id == enrollment.id
    ).all()
    return [{"module_id": p.module_id, "completed": p.completed, "completed_at": p.completed_at} for p in progress]
