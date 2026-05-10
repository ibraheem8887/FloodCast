from app import app

def test_api():
    with app.test_client() as client:
        print("Testing Islamabad District:")
        response = client.post('/api/suitability', json={'district': 'Islamabad District'})
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.get_json()}")
        
        print("\nTesting Badin District:")
        response2 = client.post('/api/suitability', json={'district': 'Badin District'})
        print(f"Status Code: {response2.status_code}")
        print(f"Response: {response2.get_json()}")

if __name__ == '__main__':
    test_api()
