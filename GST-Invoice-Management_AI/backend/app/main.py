from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Router imports
from app.routers.health import router as health_router
from app.routers.auth import router as auth_router
from app.routers.customers import router as customer_router
from app.routers.products import router as product_router
from app.routers.gst import router as gst_router
from app.routers.invoices import router as invoice_router
from app.routers.invoice_pdf import router as invoice_pdf_router
from app.routers.dashboard import router as dashboard_router
from app.routers.gst import router as gst_router
from app.routers.auth import router as auth_router
from app.routers import password_reset
from app.routers.reports import router as reports_router
from app.routers.ai_assistant import router as ai_router



# FastAPI application
app = FastAPI(
    title="GST Invoice Management AI",
    description="AI-powered GST Invoice Management System",
    version="1.0.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Register routers
app.include_router(health_router)
app.include_router(auth_router)
app.include_router(customer_router)
app.include_router(product_router)
app.include_router(gst_router)
app.include_router(invoice_router)
app.include_router(invoice_pdf_router)
app.include_router(dashboard_router)
app.include_router(auth_router)
app.include_router(password_reset.router)
app.include_router(reports_router)
app.include_router(ai_router)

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