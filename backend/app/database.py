import os
from sqlmodel import create_engine, SQLModel, Session
from sqlalchemy import text
from dotenv import load_dotenv

load_dotenv()

# Attempt Postgres first
db_host = os.getenv("DB_HOST", "localhost")
db_user = os.getenv("POSTGRES_USER", "postgres")
db_pass = os.getenv("POSTGRES_PASSWORD", "postgres")
db_name = os.getenv("POSTGRES_DB", "neural_todo")

POSTGRES_URL = f"postgresql://{db_user}:{db_pass}@{db_host}:5432/{db_name}"
SQLITE_URL = "sqlite:///./neural_volatile.db"

# Select engine based on availability
try:
    # Quick probe to see if Postgres is up
    engine = create_engine(POSTGRES_URL, connect_args={"connect_timeout": 2})
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    print("Neural Core: Linked to Primary PostgreSQL Node.")
except Exception:
    print("Neural Core: Primary Node offline. Synchronizing with Local SQLite node...")
    engine = create_engine(SQLITE_URL, connect_args={"check_same_thread": False})

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        try:
            yield session
        except Exception:
            session.rollback()
            raise
