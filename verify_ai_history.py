import requests
import uuid

BASE_URL = "http://localhost:8000"

def test_ai_history():
    # 1. Register a new user
    email = f"test_{uuid.uuid4().hex[:6]}@example.com"
    password = "password123"
    print(f"Registering user: {email}")
    reg_res = requests.post(f"{BASE_URL}/auth/register", json={
        "email": email,
        "password": password,
        "full_name": "Test User"
    })
    assert reg_res.status_code == 200
    
    # 2. Login
    print("Logging in...")
    login_res = requests.post(f"{BASE_URL}/auth/login", data={
        "username": email,
        "password": password
    })
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 3. Start a new AI chat session
    print("Starting first chat session...")
    chat_res1 = requests.post(f"{BASE_URL}/ai/chat", headers=headers, json={
        "message": "Hello AI, this is session 1"
    })
    assert chat_res1.status_code == 200
    session_id = chat_res1.json()["session_id"]
    print(f"Session 1 created with ID: {session_id}")
    
    # 4. Continue the same session
    print("Continuing session 1...")
    chat_res2 = requests.post(f"{BASE_URL}/ai/chat", headers=headers, json={
        "message": "What did I just say?",
        "session_id": session_id
    })
    assert chat_res2.status_code == 200
    print("Session 1 continued successfully")
    
    # 5. Start another session
    print("Starting second chat session...")
    chat_res3 = requests.post(f"{BASE_URL}/ai/chat", headers=headers, json={
        "message": "This is session 2"
    })
    assert chat_res3.status_code == 200
    session_id2 = chat_res3.json()["session_id"]
    print(f"Session 2 created with ID: {session_id2}")
    
    # 6. List sessions
    print("Listing sessions...")
    list_res = requests.get(f"{BASE_URL}/ai/sessions/", headers=headers)
    assert list_res.status_code == 200
    sessions = list_res.json()
    assert len(sessions) >= 2
    print(f"Found {len(sessions)} sessions")
    
    # 7. Get messages for session 1
    print("Getting messages for session 1...")
    msgs_res = requests.get(f"{BASE_URL}/ai/sessions/{session_id}", headers=headers)
    assert msgs_res.status_code == 200
    msgs = msgs_res.json()
    assert len(msgs) == 4 # 2 user, 2 assistant
    print(f"Found {len(msgs)} messages in session 1")
    
    # 8. Delete session 2
    print("Deleting session 2...")
    del_res = requests.delete(f"{BASE_URL}/ai/sessions/{session_id2}", headers=headers)
    assert del_res.status_code == 200
    
    # 9. Verify deletion
    list_res2 = requests.get(f"{BASE_URL}/ai/sessions/", headers=headers)
    sessions2 = list_res2.json()
    assert len(sessions2) == 1
    print("Session 2 deleted successfully")
    
    print("\nALL TESTS PASSED!")

if __name__ == "__main__":
    try:
        test_ai_history()
    except Exception as e:
        print(f"TEST FAILED: {e}")
        import traceback
        traceback.print_exc()
