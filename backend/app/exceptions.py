import json, logging, sys
from datetime import datetime, timezone
from fastapi import HTTPException, status


class JSONFormatter(logging.Formatter):
    """Structured JSON log formatter — emits one JSON object per line."""
    def format(self, record: logging.LogRecord) -> str:
        obj = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if record.exc_info and record.exc_info[0]:
            obj["exception"] = self.formatException(record.exc_info)
        # Attach extra fields passed via extra={}
        for key in ("request_id", "user_id", "path", "method", "duration_ms"):
            val = getattr(record, key, None)
            if val is not None:
                obj[key] = val
        return json.dumps(obj, default=str)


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

# Configure a module‑level structured logger
logger = logging.getLogger("neural_backend")
if not logger.handlers:
    logger.setLevel(logging.INFO)
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(JSONFormatter())
    logger.addHandler(handler)
