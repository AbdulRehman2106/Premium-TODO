import pytest
from fastapi.testclient import TestClient
from sqlmodel import SQLModel, Session, create_engine
from sqlmodel.pool import StaticPool
from app.main import app
from app.database import get_session

@pytest.fixture(name="session")
def session_fixture():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    connection = engine.connect()
    transaction = connection.begin()
    SQLModel.metadata.create_all(connection)
    session = Session(bind=connection)
    yield session
    session.close()
    transaction.rollback()
    connection.close()

@pytest.fixture(name="client")
def client_fixture(session: Session):
    def get_session_override():
        return session
    app.dependency_overrides[get_session] = get_session_override
    client = TestClient(app)
    yield client
    app.dependency_overrides.clear()


TEST_PASSWORD = "TestPass123!@"

def _register_and_login(client: TestClient, email: str, password: str = TEST_PASSWORD):
    """Register + login a test user and return Authorization headers."""
    client.post("/auth/register", json={
        "email": email, "password": password, "full_name": email.split("@")[0]
    })
    login = client.post("/auth/login", data={"username": email, "password": password})
    assert login.status_code == 200, f"Login failed for {email}: {login.text}"
    token = login.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture(name="auth_headers")
def auth_headers_fixture(client: TestClient):
    """Default test user with known credentials."""
    return _register_and_login(client, "authuser@example.com")


@pytest.fixture(name="second_auth_headers")
def second_auth_headers_fixture(client: TestClient):
    """A second test user, distinct from the default auth_headers user."""
    return _register_and_login(client, "second@example.com")
