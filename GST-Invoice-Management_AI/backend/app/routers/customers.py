from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db

from app.helpers.dependencies import (
    get_current_user,
    require_admin
)

from app.schemas.customer import (
    CustomerCreate,
    CustomerUpdate,
    CustomerResponse
)

from app.services.customer_service import (
    CustomerService
)


router = APIRouter(
    prefix="/api/customers",
    tags=["Customers"],
    dependencies=[Depends(get_current_user)]
)


@router.get(
    "",
    response_model=list[CustomerResponse]
)
def get_all(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):

    return CustomerService(db).get_all(
        skip, limit
    )


@router.get(
    "/search",
    response_model=list[CustomerResponse]
)
def search(
    keyword: str = Query(min_length=1, max_length=150),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):

    return CustomerService(db).search(
        keyword, skip, limit
    )


@router.get(
    "/{customer_id}",
    response_model=CustomerResponse
)
def get_by_id(
    customer_id: int,
    db: Session = Depends(get_db)
):

    return CustomerService(db).get_by_id(
        customer_id
    )


@router.post(
    "",
    response_model=CustomerResponse,
    status_code=201
)
def create(
    request: CustomerCreate,
    db: Session = Depends(get_db)
):

    return CustomerService(db).create(request)


@router.put(
    "/{customer_id}",
    response_model=CustomerResponse
)
def update(
    customer_id: int,
    request: CustomerUpdate,
    db: Session = Depends(get_db)
):

    return CustomerService(db).update(
        customer_id,
        request
    )


@router.delete(
    "/{customer_id}",
    dependencies=[Depends(require_admin)]
)
def delete(
    customer_id: int,
    db: Session = Depends(get_db)
):

    return CustomerService(db).delete(
        customer_id
    )