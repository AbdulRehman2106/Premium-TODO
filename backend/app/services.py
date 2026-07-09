"""AIService singleton for importing without circular deps."""
from .ai_service import AIService

ai_service = AIService()
