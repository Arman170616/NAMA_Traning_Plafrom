from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
import models, schemas, auth

router = APIRouter(prefix="/api/courses", tags=["Courses"])


@router.get("", response_model=List[schemas.CourseResponse])
def list_courses(
    category: Optional[str] = None,
    level: Optional[str] = None,
    featured: Optional[bool] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    query = db.query(models.Course).filter(models.Course.is_active == True)
    if category:
        query = query.filter(models.Course.category == category)
    if level:
        query = query.filter(models.Course.level == level)
    if featured is not None:
        query = query.filter(models.Course.is_featured == featured)
    if search:
        query = query.filter(models.Course.title.ilike(f"%{search}%"))
    courses = query.offset(skip).limit(limit).all()
    result = []
    for c in courses:
        total_modules = len([m for m in c.modules if m.is_active])
        total_enrolled = len(c.enrollments)
        cr = schemas.CourseResponse.model_validate(c)
        cr.total_modules = total_modules
        cr.total_enrolled = total_enrolled
        result.append(cr)
    return result


@router.get("/{course_id}", response_model=schemas.CourseResponse)
def get_course(course_id: int, db: Session = Depends(get_db)):
    course = db.query(models.Course).filter(
        models.Course.id == course_id,
        models.Course.is_active == True
    ).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    cr = schemas.CourseResponse.model_validate(course)
    cr.total_modules = len([m for m in course.modules if m.is_active])
    cr.total_enrolled = len(course.enrollments)
    return cr


@router.get("/{course_id}/modules", response_model=List[schemas.ModuleResponse])
def get_modules(course_id: int, db: Session = Depends(get_db)):
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return [m for m in course.modules if m.is_active]


@router.post("", response_model=schemas.CourseResponse, status_code=201)
def create_course(
    course_in: schemas.CourseCreate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    course = models.Course(**course_in.model_dump())
    db.add(course)
    db.commit()
    db.refresh(course)
    cr = schemas.CourseResponse.model_validate(course)
    cr.total_modules = 0
    cr.total_enrolled = 0
    return cr


@router.put("/{course_id}", response_model=schemas.CourseResponse)
def update_course(
    course_id: int,
    update: schemas.CourseUpdate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    for field, value in update.model_dump(exclude_unset=True).items():
        setattr(course, field, value)
    db.commit()
    db.refresh(course)
    cr = schemas.CourseResponse.model_validate(course)
    cr.total_modules = len([m for m in course.modules if m.is_active])
    cr.total_enrolled = len(course.enrollments)
    return cr


@router.post("/{course_id}/modules", response_model=schemas.ModuleResponse, status_code=201)
def add_module(
    course_id: int,
    module_in: schemas.ModuleCreate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    data = module_in.model_dump()
    if data.get("materials"):
        data["materials"] = [m if isinstance(m, dict) else m.model_dump() for m in data["materials"]]
    module = models.Module(course_id=course_id, **data)
    db.add(module)
    db.commit()
    db.refresh(module)
    return module


@router.delete("/{course_id}", status_code=204)
def delete_course(
    course_id: int,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    course.is_active = False
    db.commit()
