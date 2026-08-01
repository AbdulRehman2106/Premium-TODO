"""Shared pagination dependency."""
from fastapi import Query
from typing import NamedTuple


class Pagination(NamedTuple):
    skip: int
    limit: int


def pagination_params(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(50, ge=1, le=200, description="Max records to return"),
) -> Pagination:
    return Pagination(skip=skip, limit=limit)
