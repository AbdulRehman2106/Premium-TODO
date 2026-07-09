"""
End-to-End Test Suite for Neural TODO Platform
Tests: Auth, CRUD, AI Chat, Team, Project, Upload, Edge Cases
"""
import requests, json, sys, uuid
from datetime import date

TEST_UID = uuid.uuid4().hex[:8]
TEST_EMAIL = f"e2e_{TEST_UID}@test.com"
BASE = "http://localhost:8000"
PASS = 0
FAIL = 0

def check(desc, cond, detail=""):
    global PASS, FAIL
    if cond:
        PASS += 1
        print(f"  [PASS] {desc}")
    else:
        FAIL += 1
        short = detail[:80].replace('\n',' ') if detail else ""
        print(f"  [FAIL] {desc} — {short}")

def log(msg):
    print(f"\n{'='*60}\n{msg}\n{'='*60}")

# ============================================================
log("PHASE 1: HEALTH & REGISTRATION")
# ============================================================

r = requests.get(f"{BASE}/health")
check("Health endpoint", r.status_code == 200 and r.json().get("database") == "connected")

r = requests.post(f"{BASE}/auth/register", json={"email": TEST_EMAIL, "password": "E2eTest1!@", "full_name": "E2E User"})
check("Register with strong password", r.status_code == 200)

r = requests.post(f"{BASE}/auth/register", json={"email": TEST_EMAIL, "password": "E2eTest1!@"})
check("Duplicate registration blocked", r.status_code == 400)

r = requests.post(f"{BASE}/auth/register", json={"email": "weak@test.com", "password": "weak1"})
check("Weak password rejected", r.status_code == 400)

# ============================================================
log("PHASE 2: AUTH FLOWS")
# ============================================================

r = requests.post(f"{BASE}/auth/login", data={"username": TEST_EMAIL, "password": "E2eTest1!@"})
check("Login with correct credentials", r.status_code == 200)
TOKEN = r.json().get("access_token", "")
REFRESH = r.json().get("refresh_token", "")
check("Access token returned", bool(TOKEN))
check("Refresh token returned", bool(REFRESH))
H = {"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"}

r = requests.post(f"{BASE}/auth/login", data={"username": TEST_EMAIL, "password": "WrongPass99!"})
check("Login with wrong password rejected", r.status_code == 400)

r = requests.get(f"{BASE}/auth/me", headers=H)
check("Auth/me returns user", r.status_code == 200 and r.json().get("email") == TEST_EMAIL)

r = requests.post(f"{BASE}/auth/refresh", params={"refresh_token": REFRESH})
check("Token refresh works", r.status_code == 200 and "access_token" in r.json())
if r.ok:
    TOKEN = r.json()["access_token"]
    H = {"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"}

# ============================================================
log("PHASE 3: TASKS")
# ============================================================

TODAY = date.today().isoformat()

r = requests.get(f"{BASE}/tasks/", headers=H)
check("List tasks", r.status_code == 200)

r = requests.post(f"{BASE}/tasks/", json={"title": "Task 1", "priority": "high", "date": TODAY, "time": "14:00"}, headers=H)
check("Create task", r.status_code == 200)
if r.ok: T1 = r.json()["id"]

r = requests.post(f"{BASE}/tasks/", json={"title": "Task 2", "priority": "urgent", "date": TODAY, "time": "15:00"}, headers=H)
check("Create task 2", r.status_code == 200)

r = requests.patch(f"{BASE}/tasks/{T1}", json={"status": "done"}, headers=H)
check("Update task", r.status_code == 200 and r.json()["status"] == "done")

r = requests.delete(f"{BASE}/tasks/{T1}", headers=H)
check("Delete task", r.status_code == 200)

# ============================================================
log("PHASE 4: PROJECTS")
# ============================================================

r = requests.post(f"{BASE}/projects/", json={"name": "E2E Project", "color": "#FF0080"}, headers=H)
check("Create project", r.status_code == 200)
if r.ok: PID = r.json()["id"]

r = requests.patch(f"{BASE}/projects/{PID}", json={"status": "completed"}, headers=H)
check("Update project", r.status_code == 200)

r = requests.delete(f"{BASE}/projects/{PID}", headers=H)
check("Delete project", r.status_code == 200)

# ============================================================
log("PHASE 5: TEAMS")
# ============================================================

r = requests.post(f"{BASE}/teams/", json={"name": "E2E Team"}, headers=H)
check("Create team", r.status_code == 200)
if r.ok: TID = r.json()["id"]

r = requests.get(f"{BASE}/teams/{TID}", headers=H)
check("Get team (auth)", r.status_code == 200)

r = requests.get(f"{BASE}/teams/{TID}/members", headers=H)
check("List members", r.status_code == 200)

r = requests.delete(f"{BASE}/teams/{TID}", headers=H)
check("Delete team", r.status_code == 200)

# ============================================================
log("PHASE 6: AI + NOTIFICATIONS")
# ============================================================

r = requests.post(f"{BASE}/ai/chat", json={"message": "Hello"}, headers=H)
check("AI chat", r.status_code == 200)
if r.ok: SID = r.json()["session_id"]

r = requests.get(f"{BASE}/ai/sessions/", headers=H)
check("AI sessions", r.status_code == 200)

r = requests.get(f"{BASE}/notifications/", headers=H)
check("Notifications", r.status_code == 200)

# ============================================================
log("PHASE 7: UPLOAD")
# ============================================================

r = requests.post(f"{BASE}/upload", files={"file": ("t.txt", b"hi")}, headers={"Authorization": f"Bearer {TOKEN}"})
check("Upload with auth", r.status_code == 200)

r = requests.post(f"{BASE}/upload", files={"file": ("t.txt", b"hi")}, headers={"Authorization": "Bearer bad"})
check("Upload no auth", r.status_code in (401, 403))

r = requests.post(f"{BASE}/upload", files={"file": ("hack.exe", b"x", "application/x-msdownload")}, headers={"Authorization": f"Bearer {TOKEN}"})
check("Upload EXE blocked", r.status_code == 400)

# ============================================================
log("PHASE 8: SECURITY")
# ============================================================

r = requests.options(f"{BASE}/tasks/", headers={"Origin": "http://localhost:3000"})
check("CORS headers", "access-control-allow-origin" in r.headers)

r = requests.post(f"{BASE}/auth/logout", headers=H)
check("Logout", r.status_code == 200)

r = requests.get(f"{BASE}/auth/me", headers=H)
check("Auth after logout = 401", r.status_code == 401)

# ============================================================
log(f"RESULTS")
# ============================================================

TOTAL = PASS + FAIL
print(f"  Total: {TOTAL}  Passed: {PASS}  Failed: {FAIL}")
if FAIL == 0:
    print("  [ALL PASSED]")
else:
    print(f"  [{FAIL} FAILED]")
    sys.exit(1)
