from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from database import get_db
import models, schemas, auth

router = APIRouter(prefix="/api/assessments", tags=["Assessments"])


@router.get("/course/{course_id}", response_model=List[schemas.AssessmentResponse])
def get_course_assessments(course_id: int, db: Session = Depends(get_db)):
    assessments = db.query(models.Assessment).filter(
        models.Assessment.course_id == course_id,
        models.Assessment.is_active == True
    ).all()
    result = []
    for a in assessments:
        ar = schemas.AssessmentResponse.model_validate(a)
        ar.question_count = len(a.questions)
        result.append(ar)
    return result


@router.get("/{assessment_id}", response_model=schemas.AssessmentResponse)
def get_assessment(assessment_id: int, db: Session = Depends(get_db)):
    assessment = db.query(models.Assessment).filter(
        models.Assessment.id == assessment_id,
        models.Assessment.is_active == True
    ).first()
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")
    ar = schemas.AssessmentResponse.model_validate(assessment)
    ar.question_count = len(assessment.questions)
    return ar


@router.get("/{assessment_id}/questions", response_model=List[schemas.QuestionResponse])
def get_questions(
    assessment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    assessment = db.query(models.Assessment).filter(
        models.Assessment.id == assessment_id
    ).first()
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    questions = sorted(assessment.questions, key=lambda q: q.order)
    return questions


@router.post("/{assessment_id}/attempt", response_model=schemas.AttemptResponse)
def start_attempt(
    assessment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    assessment = db.query(models.Assessment).filter(
        models.Assessment.id == assessment_id
    ).first()
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    # Check for an existing incomplete attempt
    existing = db.query(models.AssessmentAttempt).filter(
        models.AssessmentAttempt.user_id == current_user.id,
        models.AssessmentAttempt.assessment_id == assessment_id,
        models.AssessmentAttempt.completed_at == None
    ).first()
    if existing:
        return existing

    attempt = models.AssessmentAttempt(
        user_id=current_user.id,
        assessment_id=assessment_id
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return attempt


@router.post("/{assessment_id}/submit", response_model=schemas.AttemptResponse)
def submit_assessment(
    assessment_id: int,
    submission: schemas.AssessmentSubmit,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    assessment = db.query(models.Assessment).filter(
        models.Assessment.id == assessment_id
    ).first()
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    attempt = db.query(models.AssessmentAttempt).filter(
        models.AssessmentAttempt.user_id == current_user.id,
        models.AssessmentAttempt.assessment_id == assessment_id,
        models.AssessmentAttempt.completed_at == None
    ).first()
    if not attempt:
        raise HTTPException(status_code=400, detail="No active attempt found. Start an attempt first.")

    # Grade answers
    answers_map = {a.question_id: a.answer for a in submission.answers}
    total_points = 0.0
    earned_points = 0.0
    feedback = {}

    for question in assessment.questions:
        total_points += question.points
        user_answer = answers_map.get(question.id, "")
        is_correct = user_answer.strip().lower() == question.correct_answer.strip().lower()
        if is_correct:
            earned_points += question.points
        feedback[str(question.id)] = {
            "correct": is_correct,
            "user_answer": user_answer,
            "correct_answer": question.correct_answer,
            "explanation": question.explanation or ""
        }

    score = (earned_points / total_points * 100) if total_points > 0 else 0
    passed = score >= assessment.passing_score

    attempt.completed_at = datetime.utcnow()
    attempt.score = round(score, 2)
    attempt.passed = passed
    attempt.answers = answers_map
    attempt.feedback = feedback

    db.commit()
    db.refresh(attempt)
    return attempt


@router.get("/my/attempts")
def my_attempts(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    attempts = db.query(models.AssessmentAttempt).filter(
        models.AssessmentAttempt.user_id == current_user.id,
        models.AssessmentAttempt.completed_at != None
    ).all()
    return attempts


# Admin: create assessment with questions
@router.post("", response_model=schemas.AssessmentResponse, status_code=201)
def create_assessment(
    assessment_in: schemas.AssessmentCreate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin)
):
    data = assessment_in.model_dump(exclude={"questions"})
    assessment = models.Assessment(**data)
    db.add(assessment)
    db.flush()

    if assessment_in.questions:
        for q in assessment_in.questions:
            question = models.Question(assessment_id=assessment.id, **q.model_dump())
            db.add(question)

    db.commit()
    db.refresh(assessment)
    ar = schemas.AssessmentResponse.model_validate(assessment)
    ar.question_count = len(assessment.questions)
    return ar
