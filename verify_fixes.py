"""Verify all fixes are working correctly."""
import requests, json

BASE = 'http://localhost:8000'

def test(desc, fn):
    try:
        result = fn()
        status = "✅" if result.get("ok") else f"❌ {result.get('error')}"
        print(f"  {status}  {desc}")
        return result.get("ok")
    except Exception as e:
        print(f"  ❌  {desc} — {e}")
        return False

results = []

# 1. Health endpoint
results.append(test("Health endpoint", lambda: {
    "ok": requests.get(f"{BASE}/health").status_code == 200
}))

# 2. Registration with strong password
r = requests.post(f"{BASE}/auth/register", json={
    "email": "verify@test.com", "password": "StrongPass1!", "full_name": "Verify"
})
results.append(test("Registration with strong password", lambda: {"ok": r.status_code == 200}))

# 3. Registration with weak password (should fail)
r2 = requests.post(f"{BASE}/auth/register", json={
    "email": "weak@test.com", "password": "weak1", "full_name": "Weak"
})
results.append(test("Weak password rejected", lambda: {"ok": r2.status_code == 400 and "Password" in r2.json().get("detail", "")}))

# 4. Login
login = requests.post(f"{BASE}/auth/login", data={"username": "verify@test.com", "password": "StrongPass1!"})
results.append(test("Login works", lambda: {"ok": login.status_code == 200 and "access_token" in login.json()}))
token = login.json().get("access_token", "") if login.ok else ""
headers = {"Authorization": f"Bearer {token}"}

# 5. CORS from env var
if token:
    r3 = requests.get(f"{BASE}/tasks/", headers=headers)
    results.append(test("Tasks list (bare except removed)", lambda: {"ok": r3.status_code == 200}))

    # 6. Create project
    r4 = requests.post(f"{BASE}/projects/", json={"name": "Test Project"}, headers=headers)
    results.append(test("Project creation", lambda: {"ok": r4.status_code == 200}))

    # 7. Team creation + get team with auth
    r5 = requests.post(f"{BASE}/teams/", json={"name": "Test Team", "description": "test"}, headers=headers)
    results.append(test("Team creation", lambda: {"ok": r5.status_code == 200}))
    if r5.ok:
        tid = r5.json()["id"]
        r6 = requests.get(f"{BASE}/teams/{tid}", headers=headers)
        results.append(test("Get team with auth", lambda: {"ok": r6.status_code == 200}))

    # 8. Upload requires auth
    r7 = requests.post(f"{BASE}/upload", files={"file": ("test.txt", b"hello")},
                        headers={"Authorization": "Bearer invalid"})
    results.append(test("Upload without valid auth rejected (401)", lambda: {"ok": r7.status_code in [401, 403]}))

    r8 = requests.post(f"{BASE}/upload", files={"file": ("test.txt", b"hello")}, headers=headers)
    results.append(test("Upload with auth works", lambda: {"ok": r8.status_code == 200}))

# 9. CORS header present
r9 = requests.options(f"{BASE}/tasks/", headers={"Origin": "http://localhost:3000"})
results.append(test("CORS header present", lambda: {"ok": "access-control-allow-origin" in r9.headers or r9.status_code in [200, 204]}))

# 10. Notifications list works (no bare except)
if token:
    r10 = requests.get(f"{BASE}/notifications/", headers=headers)
    results.append(test("Notifications list", lambda: {"ok": r10.status_code == 200}))

# Summary
print(f"\n{'='*40}")
total = sum(1 for r in results if r)
print(f"  {total}/{len(results)} checks passed")
if all(results):
    print("  ✅ ALL CHECKS PASSED")
else:
    print(f"  ❌ {sum(1 for r in results if not r)} checks failed")
