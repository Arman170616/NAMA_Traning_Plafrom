from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
import models, schemas, auth

router = APIRouter(prefix="/api/jobs", tags=["Jobs"])


@router.get("", response_model=List[schemas.JobResponse])
def list_jobs(
    job_type: Optional[str] = None,
    location: Optional[str] = None,
    department: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.JobOpportunity).filter(models.JobOpportunity.is_active == True)
    if job_type:
        query = query.filter(models.JobOpportunity.job_type == job_type)
    if location:
        query = query.filter(models.JobOpportunity.location.ilike(f"%{location}%"))
    if department:
        query = query.filter(models.JobOpportunity.department.ilike(f"%{department}%"))
    return query.order_by(models.JobOpportunity.created_at.desc()).all()


@router.get("/{job_id}", response_model=schemas.JobResponse)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(models.JobOpportunity).filter(
        models.JobOpportunity.id == job_id,
        models.JobOpportunity.is_active == True
    ).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.post("", response_model=schemas.JobResponse, status_code=201)
def create_job(
    job_in: schemas.JobCreate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    job = models.JobOpportunity(**job_in.model_dump())
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


@router.put("/{job_id}", response_model=schemas.JobResponse)
def update_job(
    job_id: int,
    update: schemas.JobUpdate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    job = db.query(models.JobOpportunity).filter(models.JobOpportunity.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    for field, value in update.model_dump(exclude_unset=True).items():
        setattr(job, field, value)
    db.commit()
    db.refresh(job)
    return job


@router.delete("/{job_id}", status_code=204)
def delete_job(
    job_id: int,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    job = db.query(models.JobOpportunity).filter(models.JobOpportunity.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    job.is_active = False
    db.commit()
