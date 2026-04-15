from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models, schemas, auth

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/stats", response_model=schemas.AdminStats)
def get_stats(
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    return schemas.AdminStats(
        total_users=db.query(models.User).count(),
        total_courses=db.query(models.Course).filter(models.Course.is_active == True).count(),
        total_enrollments=db.query(models.Enrollment).count(),
        total_certificates=db.query(models.Certificate).count(),
        total_jobs=db.query(models.JobOpportunity).filter(models.JobOpportunity.is_active == True).count(),
        active_users=db.query(models.User).filter(models.User.is_active == True).count(),
    )


@router.get("/users", response_model=List[schemas.UserResponse])
def list_users(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    return db.query(models.User).offset(skip).limit(limit).all()


@router.put("/users/{user_id}/role")
def update_user_role(
    user_id: int,
    role: str,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    if role not in ("student", "admin", "instructor"):
        raise HTTPException(status_code=400, detail="Invalid role")
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = role
    db.commit()
    return {"message": f"User role updated to {role}"}


@router.put("/users/{user_id}/toggle-active")
def toggle_user_active(
    user_id: int,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = not user.is_active
    db.commit()
    return {"message": f"User {'activated' if user.is_active else 'deactivated'}", "is_active": user.is_active}


@router.get("/enrollments")
def list_all_enrollments(
    course_id: int = None,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    query = db.query(models.Enrollment)
    if course_id:
        query = query.filter(models.Enrollment.course_id == course_id)
    enrollments = query.all()
    result = []
    for e in enrollments:
        result.append({
            "id": e.id,
            "user_id": e.user_id,
            "user_name": f"{e.user.first_name} {e.user.last_name}",
            "user_email": e.user.email,
            "course_id": e.course_id,
            "course_title": e.course.title,
            "enrolled_at": e.enrolled_at,
            "progress": e.progress,
            "status": e.status,
        })
    return result


@router.get("/certificates")
def list_all_certificates(
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    certs = db.query(models.Certificate).all()
    result = []
    for c in certs:
        result.append({
            "id": c.id,
            "certificate_number": c.certificate_number,
            "user_name": f"{c.user.first_name} {c.user.last_name}",
            "user_email": c.user.email,
            "course_title": c.course.title,
            "issued_at": c.issued_at,
        })
    return result
