from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db

from app.helpers.dependencies import (
    get_current_user,
    require_admin
)

from app.schemas.product import (
    ProductCreate,
    ProductUpdate,
    ProductResponse
)

from app.services.product_service import (
    ProductService
)


router = APIRouter(
    prefix="/api/products",
    tags=["Products"],
    dependencies=[Depends(get_current_user)]
)


@router.get(
    "",
    response_model=list[ProductResponse]
)
def get_all(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):

    return ProductService(db).get_all(
        skip, limit
    )


@router.get(
    "/search",
    response_model=list[ProductResponse]
)
def search(
    keyword: str = Query(
        min_length=1,
        max_length=150
    ),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):

    return ProductService(db).search(
        keyword, skip, limit
    )


@router.get(
    "/low-stock",
    response_model=list[ProductResponse]
)
def low_stock(
    threshold: int = Query(10, ge=0),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):

    return ProductService(db).get_low_stock(
        threshold, skip, limit
    )


@router.get(
    "/{product_id}",
    response_model=ProductResponse
)
def get_by_id(
    product_id: int,
    db: Session = Depends(get_db)
):

    return ProductService(db).get_by_id(
        product_id
    )


@router.post(
    "",
    response_model=ProductResponse,
    status_code=201,
    dependencies=[Depends(require_admin)]
)
def create(
    request: ProductCreate,
    db: Session = Depends(get_db)
):

    return ProductService(db).create(request)


@router.put(
    "/{product_id}",
    response_model=ProductResponse,
    dependencies=[Depends(require_admin)]
)
def update(
    product_id: int,
    request: ProductUpdate,
    db: Session = Depends(get_db)
):

    return ProductService(db).update(
        product_id,
        request
    )


@router.delete(
    "/{product_id}",
    dependencies=[Depends(require_admin)]
)
def delete(
    product_id: int,
    db: Session = Depends(get_db)
):

    return ProductService(db).delete(
        product_id
    )