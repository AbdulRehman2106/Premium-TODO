import requests
import json

url = "http://localhost:8000/ai/chat"
payload = {"message": "Hello Neural Assistant, optimize my momentum!"}
headers = {
    "Content-Type": "application/json",
    "Authorization": "Bearer neural-test-token"
}

try:
    response = requests.post(url, data=json.dumps(payload), headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
except Exception as e:
    print(f"Error: {e}")
