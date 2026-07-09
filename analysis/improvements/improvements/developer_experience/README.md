# Developer Experience Improvements

## 1. No ESLint/Prettier Configuration for Backend

### Current Situation
The backend has no linting or formatting configuration. Python files are formatted inconsistently:
- Mix of single and double quotes
- Mixed line spacing (some files have blank lines between functions, some don't)
- No `pyproject.toml` with tool configuration
- No `ruff` or `black` configuration

### Problem
- Inconsistent code style across files
- No automated formatting on save
- PR reviews wasted on style nitpicks
- No import ordering convention

### Impact
Developer Experience

### Recommended Improvement
Add `pyproject.toml` with ruff configuration:
```toml
[tool.ruff]
line-length = 120
target-version = "py311"

[tool.ruff.lint]
select = ["E", "F", "I", "N", "W", "UP"]

[tool.ruff.format]
quote-style = "double"
```
Add VSCode settings for auto-format on save:
```json
{
  "[python]": {
    "editor.formatOnSave": true,
    "editor.defaultFormatter": "charliermarsh.ruff"
  }
}
```

### Implementation Steps
1. Create `backend/pyproject.toml` with ruff config
2. Add `ruff` to requirements.txt
3. Run `ruff check --fix backend/` to auto-fix issues
4. Add `ruff format backend/` for formatting
5. Add formatting step to CI

### Estimated Effort
Low (30 min)

### Priority
Medium

### Expected Benefits
- Consistent code style
- Automated formatting
- Catch bugs early (flake8 rules)

### Confidence
High

---

## 2. No Pre-commit Hooks

### Current Situation
No `.pre-commit-config.yaml` file exists. Commits can contain:
- Linting errors
- TypeScript errors
- Unformatted code

### Problem
- CI fails on trivial issues that could be caught before commit
- Bad commits accumulate in git history
- Developers get CI feedback slowly (minutes vs seconds)

### Impact
Developer Experience

### Recommended Improvement
Add pre-commit hooks for both frontend and backend:
```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.1.0
    hooks:
      - id: ruff
        args: [--fix]
      - id: ruff-format
  - repo: https://github.com/pre-commit/mirrors-prettier
    rev: v3.0.0
    hooks:
      - id: prettier
        files: ^frontend/
        types_or: [javascript, jsx, typescript, tsx, css, json]
```

### Implementation Steps
1. Create `.pre-commit-config.yaml` at project root
2. Install pre-commit: `pip install pre-commit && pre-commit install`
3. Add npm pre-commit script for frontend-specific checks

### Estimated Effort
Low (30 min)

### Priority
Medium

### Expected Benefits
- Catch issues before commit
- Consistent code quality
- Faster feedback loop

### Confidence
High

---

## 3. No Docker Compose for Local Development

### Current Situation
The project requires:
- Node.js (frontend)
- Python 3.11+ (backend)
- PostgreSQL (database)
- GEMINI_API_KEY (AI service)
- SMTP credentials (email)

No docker-compose.yml exists. Each dependency must be installed and configured manually.

### Problem
- New developers spend 30-60 minutes setting up dependencies
- PostgreSQL must be installed and running separately
- Different team members have different environments (Windows/Mac/Linux)
- No standardized way to run the full stack
- The volatile mode (SQLite) is a workaround for missing Postgres, not a solution

### Impact
Developer Experience

### Recommended Improvement
Add docker-compose.yml for local development:
```yaml
version: '3.8'
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: neural_todo
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      DB_HOST: db
      GEMINI_API_KEY: ${GEMINI_API_KEY}
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:8000
    depends_on:
      - backend

volumes:
  pgdata:
```

### Implementation Steps
1. Create Dockerfile for backend (Python FastAPI)
2. Create Dockerfile for frontend (Node.js Next.js)
3. Create docker-compose.yml
4. Add environment variables template (.env.example)
5. Document docker usage in README

### Estimated Effort
Medium (2-3 hours)

### Priority
Medium

### Expected Benefits
- One command to start the full stack
- Consistent environment across team
- No manual PostgreSQL setup

### Confidence
High

---

## 4. Missing .env.example -- Developers Don't Know What to Configure

### Current Situation
No `.env.example` file. The `.env` files are gitignored. New developers must:
1. Read `auth.py` to discover `SECRET_KEY` is needed
2. Read `database.py` to discover DB config variables
3. Read `ai_service.py` to discover `GEMINI_API_KEY`
4. Read `send_email` to discover SMTP variables

### Problem
- New devs hit RuntimeError on startup ("SECRET_KEY is weak or unset")
- Discovery of required env vars is scattered across 4 files
- No documentation of optional vs required vars
- Easy to miss configuration and get runtime errors

### Impact
Developer Experience

### Recommended Improvement
Create `.env.example` at project root:
```env
# Required
SECRET_KEY=your-super-secret-neural-key

# Database (PostgreSQL)
DB_HOST=localhost
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=neural_todo

# AI Service (Optional - AI features won't work without it)
GEMINI_API_KEY=

# SMTP (Optional - OTP email sending won't work without it)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

### Implementation Steps
1. Create `.env.example` with all known env vars
2. Group vars by Required/Optional
3. Add default values where applicable
4. Document in README

### Estimated Effort
Low (15 min)

### Priority
Medium

### Expected Benefits
- Faster onboarding
- No missing-env errors
- Single source of truth for config

### Confidence
High

---

## 5. Backend requirements.txt Has No Version Pins

### Current Situation
```txt
fastapi
sqlmodel
psycopg2-binary
uvicorn
python-jose[cryptography]
passlib[bcrypt]
python-multipart
python-dotenv
alembic
google-genai[aiohttp]
```

### Problem
- No version constraints -- `pip install` gets latest versions
- Latest google-genai may have breaking API changes
- Latest fastapi may deprecate used patterns
- Reproducible builds impossible
- Different developers get different package versions

### Impact
Developer Experience, Reliability

### Recommended Improvement
Pin versions with minimums:
```txt
fastapi>=0.110.0,<1.0.0
sqlmodel>=0.0.16,<0.1.0
psycopg2-binary>=2.9.9,<3.0.0
uvicorn[standard]>=0.27.0,<1.0.0
python-jose[cryptography]>=3.3.0,<4.0.0
passlib[bcrypt]>=1.7.4,<2.0.0
python-multipart>=0.0.9,<1.0.0
python-dotenv>=1.0.0,<2.0.0
alembic>=1.13.0,<2.0.0
google-genai[aiohttp]>=0.3.0,<1.0.0
```

### Implementation Steps
1. Test current environment to determine working versions
2. Add version pins with upper bounds
3. Add `requirements-dev.txt` with pytest, ruff, etc.
4. Consider using `pip freeze > requirements.txt` from a known working environment

### Estimated Effort
Low (15 min)

### Priority
Medium

### Expected Benefits
- Reproducible builds
- No surprise breaking changes
- Consistent developer environments

### Confidence
High
