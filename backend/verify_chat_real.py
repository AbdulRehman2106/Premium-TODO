import requests
import json
import uuid

# Configuration
URL = "http://localhost:8000/ai/chat"
HEADERS = {
    "Content-Type": "application/json",
    "Authorization": "Bearer neural-test-token"
}

def test_chat(message):
    print(f"--- Sending Message to Neural Assistant ---")
    print(f"User: {message}")
    
    payload = {
        "message": message,
        "session_id": None
    }
    
    try:
        response = requests.post(URL, json=payload, headers=HEADERS)
        if response.status_code == 200:
            data = response.json()
            print(f"\n--- Neural Assistant Response ---")
            print(f"AI: {data.get('response')}")
            print(f"Session ID: {data.get('session_id')}")
        else:
            print(f"\nError: Status {response.status_code}")
            print(f"Detail: {response.text}")
    except Exception as e:
        print(f"\nFailed to connect to Neural Link: {e}")

if __name__ == "__main__":
    # Test 1: Simple Greeting
    test_chat("Hello Neural Assistant! How are you today?")
    
    print("\n" + "="*50 + "\n")
    
    # Test 2: Productivity Insights (Triggering Tool-calling logic conceptually)
    test_chat("Can you help me optimize my productivity? I have some tasks pending.")
