import requests
import sys

API_URL = "http://127.0.0.1:5000/api/suitability"

def print_report(data):
    print("\n" + "="*50)
    print("            SUITABILITY REPORT            ")
    print("="*50)
    print(f"Location:       {data.get('location', 'N/A')}")
    print(f"Data Source:    {data.get('source', 'N/A')}")
    print("-" * 50)
    print(f"Risk Category:  {data.get('category', 'N/A')}")
    print(f"Final Score:    {data.get('final_score', 'N/A')} / 10.0")
    print("-" * 50)
    print("Recommendation:")
    print(f"{data.get('recommendation', 'N/A')}")
    print("="*50 + "\n")

def main():
    print("Welcome to the Interactive Suitability QA Tool!\n")
    
    while True:
        choice = input("Enter 1 for District Name or 2 for GPS Coordinates (or 'exit' to quit): ").strip()
        
        if choice.lower() == 'exit':
            print("Exiting tool. Goodbye!")
            break
            
        payload = {}
        
        if choice == '1':
            district = input("Enter District/Location Name: ").strip()
            if not district:
                print("Invalid input. Try again.\n")
                continue
            payload = {"location": district}
            
        elif choice == '2':
            lat_str = input("Enter Latitude: ").strip()
            lon_str = input("Enter Longitude: ").strip()
            
            try:
                lat = float(lat_str)
                lon = float(lon_str)
            except ValueError:
                print("Error: Latitude and Longitude must be numeric values.\n")
                continue
                
            payload = {"location": f"{lat}, {lon}"}
        else:
            print("Invalid choice. Please enter 1, 2, or 'exit'.\n")
            continue
            
        print("\nAnalyzing location... Please wait.")
        
        try:
            response = requests.post(API_URL, json=payload, timeout=15)
        except requests.exceptions.RequestException:
            print("\nError: Ensure app.py is running on http://127.0.0.1:5000\n")
            continue
            
        if response.status_code == 200:
            data = response.json()
            print_report(data)
        else:
            print(f"\nAPI Error (Status Code {response.status_code}):")
            try:
                err_data = response.json()
                print(err_data.get('error', 'Unknown Error') + "\n")
            except ValueError:
                print(response.text + "\n")

if __name__ == "__main__":
    main()
