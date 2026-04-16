from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import users, courses, enrollments, assessments, certificates, jobs, admin

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="NAMA Supply Training & Certification Platform",
    description="Professional training and certification system for the electricity and energy sector in Oman",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://68.183.177.149",
        "http://68.183.177.149:3000",
        "http://68.183.177.149:80",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(courses.router)
app.include_router(enrollments.router)
app.include_router(assessments.router)
app.include_router(certificates.router)
app.include_router(jobs.router)
app.include_router(admin.router)


@app.get("/")
def root():
    return {
        "message": "NAMA Supply Training & Certification Platform API",
        "docs": "/api/docs",
        "version": "1.0.0"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}
