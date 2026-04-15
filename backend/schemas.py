from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any, Dict
from datetime import datetime


# ── Auth ──────────────────────────────────────────────────────────────────────

class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    user_id: Optional[int] = None
    role: Optional[str] = None


# ── User ──────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    phone: Optional[str] = None


class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None


class UserResponse(BaseModel):
    id: int
    email: str
    first_name: str
    last_name: str
    phone: Optional[str]
    role: str
    is_active: bool
    created_at: datetime
    bio: Optional[str]
    avatar_url: Optional[str]

    class Config:
        from_attributes = True


class UserLogin(BaseModel):
    email: EmailStr
    password: str


# ── Module ────────────────────────────────────────────────────────────────────

class MaterialItem(BaseModel):
    name: str
    url: str
    type: Optional[str] = "pdf"


class ModuleCreate(BaseModel):
    title: str
    description: Optional[str] = None
    video_url: Optional[str] = None
    materials: Optional[List[MaterialItem]] = None
    order: int
    duration: Optional[int] = 30


class ModuleUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    video_url: Optional[str] = None
    materials: Optional[List[MaterialItem]] = None
    order: Optional[int] = None
    duration: Optional[int] = None


class ModuleResponse(BaseModel):
    id: int
    course_id: int
    title: str
    description: Optional[str]
    video_url: Optional[str]
    materials: Optional[List[Any]]
    order: int
    duration: Optional[int]
    is_active: bool

    class Config:
        from_attributes = True


# ── Course ────────────────────────────────────────────────────────────────────

class CourseCreate(BaseModel):
    title: str
    description: str
    short_description: Optional[str] = None
    category: str
    level: str
    duration: int
    instructor: str
    instructor_bio: Optional[str] = None
    thumbnail_url: Optional[str] = None
    tags: Optional[List[str]] = None


class CourseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    short_description: Optional[str] = None
    category: Optional[str] = None
    level: Optional[str] = None
    duration: Optional[int] = None
    instructor: Optional[str] = None
    instructor_bio: Optional[str] = None
    thumbnail_url: Optional[str] = None
    is_active: Optional[bool] = None
    is_featured: Optional[bool] = None
    tags: Optional[List[str]] = None


class CourseResponse(BaseModel):
    id: int
    title: str
    description: str
    short_description: Optional[str]
    category: str
    level: str
    duration: int
    instructor: str
    instructor_bio: Optional[str]
    thumbnail_url: Optional[str]
    is_active: bool
    is_featured: bool
    created_at: datetime
    tags: Optional[List[str]]
    total_modules: Optional[int] = 0
    total_enrolled: Optional[int] = 0

    class Config:
        from_attributes = True


# ── Enrollment ────────────────────────────────────────────────────────────────

class EnrollmentResponse(BaseModel):
    id: int
    user_id: int
    course_id: int
    enrolled_at: datetime
    completed_at: Optional[datetime]
    progress: float
    status: str
    course: Optional[CourseResponse] = None

    class Config:
        from_attributes = True


class ModuleProgressResponse(BaseModel):
    module_id: int
    completed: bool
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True


# ── Assessment ────────────────────────────────────────────────────────────────

class QuestionCreate(BaseModel):
    question_text: str
    question_type: str  # multiple_choice | true_false | short_answer
    options: Optional[List[str]] = None
    correct_answer: str
    explanation: Optional[str] = None
    points: float = 1.0
    order: int = 0


class QuestionResponse(BaseModel):
    id: int
    assessment_id: int
    question_text: str
    question_type: str
    options: Optional[List[str]]
    points: float
    order: int
    # correct_answer is hidden from students

    class Config:
        from_attributes = True


class QuestionWithAnswer(QuestionResponse):
    correct_answer: str
    explanation: Optional[str]


class AssessmentCreate(BaseModel):
    course_id: int
    title: str
    description: Optional[str] = None
    passing_score: float = 70.0
    time_limit: Optional[int] = None
    questions: Optional[List[QuestionCreate]] = None


class AssessmentResponse(BaseModel):
    id: int
    course_id: int
    title: str
    description: Optional[str]
    passing_score: float
    time_limit: Optional[int]
    is_active: bool
    created_at: datetime
    question_count: Optional[int] = 0

    class Config:
        from_attributes = True


class SubmitAnswer(BaseModel):
    question_id: int
    answer: str


class AssessmentSubmit(BaseModel):
    answers: List[SubmitAnswer]


class AttemptResponse(BaseModel):
    id: int
    user_id: int
    assessment_id: int
    started_at: datetime
    completed_at: Optional[datetime]
    score: Optional[float]
    passed: Optional[bool]
    feedback: Optional[Dict[str, Any]]

    class Config:
        from_attributes = True


# ── Certificate ───────────────────────────────────────────────────────────────

class CertificateResponse(BaseModel):
    id: int
    user_id: int
    course_id: int
    issued_at: datetime
    certificate_number: str
    is_verified: bool
    user: Optional[UserResponse] = None
    course: Optional[CourseResponse] = None

    class Config:
        from_attributes = True


# ── Job ───────────────────────────────────────────────────────────────────────

class JobCreate(BaseModel):
    title: str
    description: str
    requirements: List[str]
    qualifications: Optional[List[str]] = None
    location: str
    job_type: str
    department: Optional[str] = None
    salary_range: Optional[str] = None
    deadline: Optional[datetime] = None
    required_certificate: Optional[int] = None


class JobUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[List[str]] = None
    qualifications: Optional[List[str]] = None
    location: Optional[str] = None
    job_type: Optional[str] = None
    department: Optional[str] = None
    salary_range: Optional[str] = None
    is_active: Optional[bool] = None
    deadline: Optional[datetime] = None
    required_certificate: Optional[int] = None


class JobResponse(BaseModel):
    id: int
    title: str
    description: str
    requirements: List[str]
    qualifications: Optional[List[str]]
    location: str
    job_type: str
    department: Optional[str]
    salary_range: Optional[str]
    is_active: bool
    created_at: datetime
    deadline: Optional[datetime]
    required_certificate: Optional[int]

    class Config:
        from_attributes = True


# ── Admin Stats ───────────────────────────────────────────────────────────────

class AdminStats(BaseModel):
    total_users: int
    total_courses: int
    total_enrollments: int
    total_certificates: int
    total_jobs: int
    active_users: int
