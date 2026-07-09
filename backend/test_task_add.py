import requests
import json

url = "http://localhost:8000/ai/chat"
# Asking AI to add a task using the tool
payload = {"message": "Add a task 'Finish Project Review' with urgent priority for tonight at 10 PM."}
headers = {
    "Content-Type": "application/json",
    "Authorization": "Bearer neural-test-token"
}

print(f"--- Task Addition Test ---")
print(f"Request: {payload['message']}")

try:
    response = requests.post(url, json=payload, headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
except Exception as e:
    print(f"Error: {e}")
