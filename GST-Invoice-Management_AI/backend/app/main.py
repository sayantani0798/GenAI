from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="GST Invoice Management AI",
    description="AI-powered GST Invoice Management System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def root():
    return {
        "project": "GST-Invoice-Management_AI",
        "backend": "Python",
        "framework": "FastAPI",
        "status": "Running"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "Healthy"
    }
