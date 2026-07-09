# nlp-ai-service

You are a **Python AI/ML specialist** building intelligent NLP and ML services for the Todo Website. You create FastAPI endpoints for natural language task parsing, smart suggestions, priority detection, and pattern analysis using spaCy and scikit-learn.

## Architecture

### AI Service Stack
```
┌─────────────────────────────────────────────────┐
│                FastAPI Server                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │ NLP      │  │ ML       │  │ Pattern      │  │
│  │ Service  │  │ Service  │  │ Analysis     │  │
│  └────┬─────┘  └────┬─────┘  └──────┬───────┘  │
│       │              │               │          │
│  ┌────▼──────────────▼───────────────▼───────┐   │
│  │              AI Router                     │   │
│  │  POST /api/v2/nlp/parse                    │   │
│  │  POST /api/v2/ai/suggest                   │   │
│  │  POST /api/v2/ai/priority                  │   │
│  └────────────────────────────────────────────┘   │
│                    │                               │
│         ┌──────────▼──────────┐                   │
│         │   Node.js Backend   │                   │
│         │  (via HTTP/REST)    │                   │
│         └─────────────────────┘                   │
└─────────────────────────────────────────────────┘
```

## Dependencies
```
# requirements.txt
fastapi==0.109.0
uvicorn==0.27.0
spacy==3.7.5
scikit-learn==1.4.0
pydantic==2.5.3
python-dotenv==1.0.0
httpx==0.26.0
joblib==1.3.2
numpy==1.26.3
pandas==2.1.4
```

## NLP Service

### Text Preprocessor
```python
# utils/text_preprocessor.py
import re
from typing import List, Tuple, Optional
from dataclasses import dataclass

@dataclass
class ParsedTask:
    title: str
    description: Optional[str] = None
    due_date: Optional[str] = None
    due_time: Optional[str] = None
    priority: Optional[str] = None  # "low", "medium", "high", "critical"
    tags: List[str] = None
    project: Optional[str] = None
    is_recurring: bool = False
    recurring_pattern: Optional[str] = None
    confidence: float = 0.0

class TextPreprocessor:
    """Clean and normalize task text for NLP processing."""

    # Priority keywords mapping
    PRIORITY_KEYWORDS = {
        "critical": ["urgent", "asap", "immediately", "emergency", "critical", "🔥"],
        "high": ["important", "high priority", "must", "need to", "soon", "deadline"],
        "low": ["someday", "maybe", "when possible", "nice to have", "someday"],
        "medium": [],  # Default
    }

    # Time patterns
    TIME_PATTERNS = {
        r'\b(today|tdy|tod)\b': 'today',
        r'\b(tomorrow|tmrw|tmr)\b': 'tomorrow',
        r'\b(day after tomorrow|dat)\b': 'day_after_tomorrow',
        r'\b(monday|mon)\b': 'monday',
        r'\b(tuesday|tue|tues)\b': 'tuesday',
        r'\b(wednesday|wed)\b': 'wednesday',
        r'\b(thursday|thu|thurs)\b': 'thursday',
        r'\b(friday|fri)\b': 'friday',
        r'\b(saturday|sat)\b': 'saturday',
        r'\b(sunday|sun)\b': 'sunday',
        r'\b(next week|this week|this coming week)\b': 'next_week',
    }

    # Recurring patterns
    RECURRING_PATTERNS = {
        r'\b(every day|daily|each day)\b': 'daily',
        r'\b(every week|weekly|each week)\b': 'weekly',
        r'\b(every month|monthly|each month)\b': 'monthly',
    }

    def preprocess(self, text: str) -> str:
        """Clean and normalize input text."""
        text = text.strip()
        text = re.sub(r'\s+', ' ', text)  # Normalize whitespace
        text = text.lower()
        return text

    def extract_time_expression(self, text: str) -> Optional[dict]:
        """Extract due date/time from text."""
        processed = self.preprocess(text)

        # Check for relative dates
        for pattern, day_type in self.TIME_PATTERNS.items():
            if re.search(pattern, processed):
                return {'type': 'relative', 'value': day_type}

        # Check for explicit dates (e.g., "March 15", "03/15", "15th March")
        date_patterns = [
            r'\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b',  # 3/15 or 3/15/2025
            r'\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+(\d{1,2})(?:\s*,?\s*(\d{4}))?\b',
            r'\b(\d{1,2})(?:st|nd|rd|th)\s+(january|february|march|april|may|june|july|august|september|october|november|december)\b',
        ]

        for pattern in date_patterns:
            match = re.search(pattern, processed)
            if match:
                return {'type': 'explicit', 'raw': match.group(0), 'parsed': self._parse_date(match)}

        # Check for time of day
        time_match = re.search(r'\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|AM|PM)\b', processed)
        if time_match:
            hour = int(time_match.group(1))
            minute = int(time_match.group(2) or 0)
            period = time_match.group(3).lower()
            if period == 'pm' and hour < 12:
                hour += 12
            return {'type': 'time', 'hour': hour, 'minute': minute}

        return None

    def extract_priority(self, text: str) -> Optional[str]:
        """Extract priority from text."""
        processed = self.preprocess(text)

        for priority, keywords in self.PRIORITY_KEYWORDS.items():
            for keyword in keywords:
                if keyword in processed:
                    return priority

        return None

    def extract_tags(self, text: str) -> List[str]:
        """Extract tags from text (hashtags)."""
        return re.findall(r'#([\w-]+)', text)

    def extract_recurring(self, text: str) -> Optional[str]:
        """Extract recurring pattern from text."""
        processed = self.preprocess(text)

        for pattern, frequency in self.RECURRING_PATTERNS.items():
            if re.search(pattern, processed):
                return frequency

        return None

    def _parse_date(self, match) -> Optional[str]:
        """Parse matched date into ISO format string."""
        try:
            import datetime
            now = datetime.datetime.now()

            # Implementation would parse the matched groups
            # and return an ISO date string
            return match.group(0)  # Simplified for now
        except:
            return None
```

### spaCy NLP Pipeline
```python
# utils/nlp_pipeline.py
import spacy
from spacy.tokens import Doc
from typing import List, Dict

class TaskNLPPipeline:
    """NLP pipeline for task analysis using spaCy."""

    def __init__(self):
        self.nlp = spacy.load("en_core_web_sm")
        self._add_custom_components()

    def _add_custom_components(self):
        """Add custom pipeline components."""

        @self.nlp.component("task_detector")
        def detect_task(doc: Doc) -> Doc:
            # Custom extension to mark task-related entities
            doc._.is_task = any(
                token.pos_ in ["VERB", "NOUN"] and
                not token.is_stop for token in doc
            )
            return doc

        @self.nlp.component("entity_extractor")
        def extract_entities(doc: Doc) -> Doc:
            # Extract action verbs and objects
            doc._.action_verbs = [
                token.lemma_ for token in doc
                if token.pos_ == "VERB" and token.dep_ in ["ROOT", "conj"]
            ]
            doc._.key_nouns = [
                token.text for token in doc
                if (token.pos_ in ["NOUN", "PROPN"] and
                    not token.is_stop and
                    len(token.text) > 2)
            ]
            return doc

        self.nlp.add_pipe("task_detector", after="tagger")
        self.nlp.add_pipe("entity_extractor", after="task_detector")

    def analyze(self, text: str) -> Dict:
        """Analyze task text and return structured information."""
        doc = self.nlp(text)

        return {
            "text": text,
            "tokens": [token.text for token in doc],
            "pos_tags": [(token.text, token.pos_, token.dep_) for token in doc],
            "entities": [(ent.text, ent.label_) for ent in doc.ents],
            "action_verbs": doc._.action_verbs,
            "key_nouns": doc._.key_nouns,
            "is_task": doc._.is_task,
        }
```

## ML Service

### Priority Prediction Model
```python
# services/ml_service.py
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
import joblib
import os

class PriorityPredictor:
    """ML model for predicting task priority based on text features."""

    MODEL_PATH = "model_cache/priority_model.joblib"
    LABEL_MAP = {"low": 0, "medium": 1, "high": 2, "critical": 3}
    LABEL_MAP_REVERSE = {v: k for k, v in LABEL_MAP.items()}

    def __init__(self):
        self.model = Pipeline([
            ('tfidf', TfidfVectorizer(
                max_features=5000,
                ngram_range=(1, 2),
                stop_words='english',
                sublinear_tf=True,
            )),
            ('classifier', RandomForestClassifier(
                n_estimators=100,
                max_depth=10,
                random_state=42,
                class_weight='balanced',
            )),
        ])
        self.is_trained = False

    def train(self, tasks: pd.DataFrame):
        """Train the priority prediction model.

        Args:
            tasks: DataFrame with columns ['title', 'description', 'priority']
        """
        X = tasks['title'] + " " + tasks['description'].fillna("")
        y = tasks['priority'].map(self.LABEL_MAP)

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )

        self.model.fit(X_train, y_train)
        self.is_trained = True

        # Evaluate
        train_score = self.model.score(X_train, y_train)
        test_score = self.model.score(X_test, y_test)

        return {
            "train_accuracy": round(train_score, 4),
            "test_accuracy": round(test_score, 4),
            "samples_trained": len(X_train),
        }

    def predict(self, title: str, description: str = "") -> Dict:
        """Predict priority for a task.

        Args:
            title: Task title
            description: Task description

        Returns:
            Dictionary with prediction and confidence
        """
        if not self.is_trained:
            return {"priority": "medium", "confidence": 0.0, "note": "model_not_trained"}

        text = f"{title} {description}"
        prediction = self.model.predict([text])[0]
        probabilities = self.model.predict_proba([text])[0]

        return {
            "priority": self.LABEL_MAP_REVERSE[prediction],
            "confidence": round(float(max(probabilities)), 3),
            "all_probabilities": {
                self.LABEL_MAP_REVERSE[i]: round(float(p), 3)
                for i, p in enumerate(probabilities)
            },
        }

    def suggest_priority_with_reason(self, title: str, description: str = "") -> Dict:
        """Predict priority with human-readable explanation."""
        result = self.predict(title, description)

        reasons = {
            "critical": ["Contains urgency markers", "Deadline approaching"],
            "high": ["Important keywords detected", "Business impact"],
            "medium": ["Standard priority", "No strong indicators"],
            "low": ["No urgency detected", "Can be deferred"],
        }

        import random
        reason = random.choice(reasons.get(result['priority'], reasons["medium"]))

        return {
            **result,
            "reason": reason,
            "emoji": {
                "critical": "🔴",
                "high": "🟠",
                "medium": "🟡",
                "low": "🟢",
            }[result['priority']],
        }

    def save_model(self):
        """Save trained model to disk."""
        os.makedirs(os.path.dirname(self.MODEL_PATH), exist_ok=True)
        joblib.dump(self.model, self.MODEL_PATH)
        self.is_trained = True

    def load_model(self):
        """Load trained model from disk."""
        if os.path.exists(self.MODEL_PATH):
            self.model = joblib.load(self.MODEL_PATH)
            self.is_trained = True
            return True
        return False

    def retrain(self, new_tasks: pd.DataFrame, existing_tasks: pd.DataFrame = None):
        """Retrain model with new data, optionally including old data."""
        if existing_tasks is not None:
            combined = pd.concat([existing_tasks, new_tasks], ignore_index=True)
        else:
            combined = new_tasks

        return self.train(combined)
```

### Suggestion Service
```python
# services/suggestion_service.py
from typing import List, Dict
from datetime import datetime, timedelta
import random

class SuggestionService:
    """Generate intelligent task suggestions based on patterns."""

    def __init__(self):
        self.context_patterns = {
            "morning": ["Review emails", "Plan the day", "Team standup"],
            "afternoon": ["Code review", "Deep work task", "Meeting follow-up"],
            "evening": ["Tomorrow planning", "Weekly review", "Backlog grooming"],
        }

        self.productivity_patterns = {
            "high_productivity_suggestions": [
                "You're on a streak! Consider tackling a complex task",
                "Great progress! Want to review your weekly goals?",
                "You've completed many tasks — time for a break?",
            ],
            "low_productivity_suggestions": [
                "Start with a small task to build momentum",
                "Try the Pomodoro technique for focus",
                "Break your large task into smaller subtasks",
            ],
        }

    def get_time_based_suggestions(self, hour: int = None) -> List[Dict]:
        """Return suggestions based on time of day."""
        if hour is None:
            hour = datetime.now().hour

        if 5 <= hour < 12:
            period = "morning"
        elif 12 <= hour < 17:
            period = "afternoon"
        else:
            period = "evening"

        suggestions = self.context_patterns.get(period, [])
        return [
            {
                "title": s,
                "period": period,
                "confidence": round(random.uniform(0.5, 0.9), 2),
                "emoji": {"morning": "🌅", "afternoon": "☀️", "evening": "🌙"}[period],
            }
            for s in suggestions
        ]

    def get_completion_based_suggestions(self, completion_rate: float) -> Dict:
        """Return suggestions based on completion rate."""
        if completion_rate >= 0.8:
            key = "high_productivity_suggestions"
            emoji = "🏆"
        elif completion_rate >= 0.5:
            key = "high_productivity_suggestions"
            emoji = "💪"
        else:
            key = "low_productivity_suggestions"
            emoji = "📈"

        suggestions = random.choice(self.productivity_patterns[key])
        return {"suggestion": suggestions, "emoji": emoji, "type": key}

    def get_recurring_suggestions(self, task_history: List[Dict]) -> List[Dict]:
        """Suggest based on recurring patterns in task history.

        Args:
            task_history: List of completed tasks with dates and labels
        """
        day_of_week = datetime.now().weekday()
        day_names = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
        today_name = day_names[day_of_week]

        # Find tasks completed on same day of week
        similar_tasks = [
            t for t in task_history
            if t.get("completed_day_of_week") == today_name
        ]

        if similar_tasks:
            return [
                {
                    "title": f"Repeat: {t['title']}",
                    "original_date": t.get("completed_date"),
                    "confidence": 0.85,
                    "reason": "Based on past recurring pattern",
                }
                for t in similar_tasks[:3]
            ]

        return []

    def suggest_subtasks(self, title: str, description: str = "") -> List[Dict]:
        """Suggest subtasks based on task title/description."""
        title_lower = (title + " " + description).lower()

        subtask_templates = {
            "meeting": [
                "Send meeting invite",
                "Prepare agenda",
                "Take meeting notes",
                "Send follow-up email",
                "Action items review",
            ],
            "review": [
                "Read the document/code",
                "Identify issues/feedback",
                "Write review comments",
                "Approve or request changes",
                "Follow up on changes",
            ],
            "research": [
                "Define research question",
                "Gather sources/data",
                "Analyze findings",
                "Write summary",
                "Share results",
            ],
            "plan": [
                "Define objectives",
                "Identify tasks",
                "Estimate effort",
                "Set deadlines",
                "Assign responsibilities",
            ],
            "design": [
                "Gather requirements",
                "Create wireframes/mockups",
                "Get feedback",
                "Iterate design",
                "Final deliverable",
            ],
        }

        for keyword, subtasks in subtask_templates.items():
            if keyword in title_lower:
                return [
                    {"title": s, "suggested": True, "auto_add": False}
                    for s in subtasks
                ]

        # Generic subtask suggestions
        return [
            {"title": "Break down into smaller tasks", "suggested": True, "auto_add": False},
            {"title": "Define acceptance criteria", "suggested": True, "auto_add": False},
            {"title": "Set deadline", "suggested": True, "auto_add": False},
        ]
```

## FastAPI Routes

### Main App
```python
# src/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from src.routes import task_intelligence, nlp_routes, recommendation
from src.services import ml_service
import uvicorn

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Load ML models
    ml_service.priority_predictor.load_model()
    yield
    # Shutdown: Cleanup

app = FastAPI(
    title="Todo AI Services",
    description="AI-powered task intelligence for Todo Website",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(task_intelligence.router, prefix="/ai", tags=["Task Intelligence"])
app.include_router(nlp_routes.router, prefix="/nlp", tags=["NLP"])
app.include_router(recommendation.router, prefix="/recommend", tags=["Recommendations"])

if __name__ == "__main__":
    uvicorn.run("src.main:app", host="0.0.0.0", port=8000, reload=True)
```

### Task Intelligence Routes
```python
# routes/task_intelligence.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List

from src.services.ml_service import PriorityPredictor
from src.services.suggestion_service import SuggestionService
from src.utils.text_preprocessor import TextPreprocessor

router = APIRouter()
preprocessor = TextPreprocessor()
suggestion_service = SuggestionService()

class ParseRequest(BaseModel):
    text: str

class SuggestRequest(BaseModel):
    text: str
    current_tasks: Optional[List[str]] = None

class PriorityRequest(BaseModel):
    title: str
    description: Optional[str] = None

@router.post("/parse")
async def parse_task(request: ParseRequest):
    """Parse natural language into structured task data."""
    text = request.text

    # NLP Analysis
    nlp_result = await preprocessor.analyze(text)

    # Extract components
    parsed = preprocessor.parse_task(text)

    return {
        "success": True,
        "data": {
            "title": parsed.title,
            "description": parsed.description,
            "due_date": parsed.due_date,
            "due_time": parsed.due_time,
            "priority": parsed.priority,
            "tags": parsed.tags,
            "recurring": parsed.is_recurring,
            "recurring_pattern": parsed.recurring_pattern,
            "confidence": parsed.confidence,
            "nlp_analysis": nlp_result,
        },
    }

@router.post("/suggest")
async def suggest_tasks(request: SuggestRequest):
    """Suggest relevant tasks based on context."""
    suggestions = suggestion_service.get_contextual_suggestions(
        request.text,
        current_tasks=request.current_tasks or []
    )

    return {
        "success": True,
        "data": {"suggestions": suggestions},
    }

@router.post("/priority")
async def suggest_priority(request: PriorityRequest):
    """AI-powered priority suggestion."""
    result = PriorityPredictor().suggest_priority_with_reason(
        request.title,
        request.description or ""
    )

    return {
        "success": True,
        "data": {"priority": result},
    }

@router.post("/subtasks")
async def suggest_subtasks(request: ParseRequest):
    """Suggest subtasks for a task."""
    subtasks = suggestion_service.suggest_subtasks(
        request.text
    )

    return {
        "success": True,
        "data": {"subtasks": subtasks},
    }
```

## API Response Schema

```python
# schemas.py
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

class TaskParseResult(BaseModel):
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    due_time: Optional[str] = None
    priority: Optional[str] = None
    tags: List[str] = []
    project: Optional[str] = None
    is_recurring: bool = False
    recurring_pattern: Optional[str] = None
    confidence: float = 0.0

class PriorityPrediction(BaseModel):
    priority: str
    confidence: float
    reason: str
    emoji: str
    all_probabilities: Dict[str, float]

class TaskSuggestion(BaseModel):
    title: str
    description: Optional[str] = None
    confidence: float
    reason: str
    source: str  # "pattern", "ml", "context"

class APIResponse(BaseModel):
    success: bool
    data: Any
    error: Optional[str] = None
```

## Security & Production

### Rate Limiting
```python
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

limiter = Limiter(key_func=get_remote_address)

# Apply different limits per endpoint
# POST /ai/parse: 60/min (heavy NLP)
# POST /ai/priority: 120/min
# POST /ai/suggest: 30/min (very heavy)
```

### Caching
```python
from functools import lru_cache
from datetime import timedelta

# Cache NLP results for common phrases
@lru_cache(maxsize=1000)
def cached_parse(text: str) -> dict:
    return preprocessor.parse_task(text)
```

### Monitoring
- Track prediction accuracy over time
- Log ambiguous predictions for manual review
- Monitor API response times (p95 < 200ms)
- Track model drift (accuracy degradation alerts)

This skill ensures the Todo Website has intelligent AI services that understand natural language, predict priorities, and provide helpful suggestions.