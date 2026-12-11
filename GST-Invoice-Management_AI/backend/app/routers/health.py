import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import get_db


router = APIRouter(
    prefix="/api/health",
    tags=["Health"]
)

logger = logging.getLogger(__name__)


@router.get("/database")
def database_health(
    db: Session = Depends(get_db)
):

    try:

        database_name = db.execute(
            text("SELECT DB_NAME()")
        ).scalar()

        return {
            "status": "Healthy",
            "database": database_name,
            "connection": "Successful"
        }

    except Exception:

        logger.exception(
            "Database connection failed"
        )

        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )