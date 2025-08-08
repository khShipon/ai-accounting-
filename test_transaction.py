import requests
import json

# Test the transaction processing endpoint
url = "http://localhost:5000/api/transactions"

payload = {
    "text": "Bought office supplies for $100"
}

headers = {
    "Content-Type": "application/json"
}

try:
    response = requests.post(url, data=json.dumps(payload), headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
