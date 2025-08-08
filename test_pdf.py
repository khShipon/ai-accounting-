import requests
import json

# Test the journal PDF generation endpoint
url = "http://localhost:5000/api/pdf/journal"

# Sample data for testing
payload = {
    "reportData": [
        {
            "date": "2025-07-27T01:19:37.000Z",
            "narration": "Bought office supplies for $100",
            "entries": [
                {"account": "Office Supplies", "debit": 100.0, "credit": 0.0},
                {"account": "Cash", "debit": 0.0, "credit": 100.0}
            ]
        }
    ],
    "institutionData": {
        "institutionName": "AI Accounting Guru",
        "address": "123 Business Street"
    },
    "language": "en"
}

headers = {
    "Content-Type": "application/json"
}

try:
    response = requests.post(url, data=json.dumps(payload), headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Content-Type: {response.headers.get('Content-Type')}")
    print(f"Content-Disposition: {response.headers.get('Content-Disposition')}")
    
    if response.status_code == 200:
        # Save the PDF to a file
        with open("test_journal.pdf", "wb") as f:
            f.write(response.content)
        print("PDF downloaded successfully as test_journal.pdf")
    else:
        print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
