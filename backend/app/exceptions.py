import logging
from fastapi import HTTPException, status

# Base class for all custom neural errors
class NeuralError(Exception):
    """Base exception for Neural Productivity Suite."""
    status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR
    detail: str = "Internal server error"

    def __init__(self, detail: str | None = None, status_code: int | None = None):
        if detail:
            self.detail = detail
        if status_code:
            self.status_code = status_code
        super().__init__(self.detail)

# Authentication specific error
class AuthError(NeuralError):
    status_code = status.HTTP_401_UNAUTHORIZED
    detail = "Authentication failed"

# Task related errors
class TaskNotFoundError(NeuralError):
    status_code = status.HTTP_404_NOT_FOUND
    detail = "Task not found"

# Generic business rule violation
class BusinessRuleError(NeuralError):
    status_code = status.HTTP_400_BAD_REQUEST
    detail = "Business rule violation"

# Configure a module‑level logger that can be imported elsewhere
logger = logging.getLogger("neural_backend")
if not logger.handlers:
    logger.setLevel(logging.INFO)
    handler = logging.StreamHandler()
    formatter = logging.Formatter(
        "%(asctime)s | %(levelname)s | %(name)s | %(message)s"
    )
    handler.setFormatter(formatter)
    logger.addHandler(handler)
