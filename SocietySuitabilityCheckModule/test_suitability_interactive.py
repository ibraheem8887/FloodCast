import requests
import sys

API_URL = "http://127.0.0.1:5000/api/suitability"

def print_report_card(data):
    print("\n" + "="*55)
    print("         FLOODCAST SUITABILITY REPORT CARD         ")
    print("="*55)
    print(f"Location:       {data.get('location', 'N/A')}")
    print(f"Data Source:    {data.get('source', 'N/A')}")
    print("-" * 55)
    print(f"Final Score:    {data.get('final_score', 'N/A')} / 10.0")
    print(f"Risk Category:  {data.get('category', 'N/A')}")
    print("-" * 55)
    print(f"Topography:     {data.get('topography_score', 'N/A')} / 10.0")
    print(f"Soil Risk:      {data.get('soil_score', 'N/A')} / 10.0")
    print(f"Rainfall Hist:  {data.get('rainfall_score', 'N/A')} / 10.0")
    print("-" * 55)
    print("Recommendation:")
    print(f"{data.get('recommendation', 'N/A')}")
    print("="*55 + "\n")

def main():
    print("Welcome to the Society Suitability Interactive Tester!\n")
    print("Choose input method:")
    print("1. District/Location Name")
    print("2. GPS Coordinates")
    
    choice = input("\nEnter 1 or 2: ").strip()
    
    payload = {}
    
    if choice == '1':
        district = input("Enter District/Location Name: ").strip()
        payload = {"location": district}
    elif choice == '2':
        lat_str = input("Enter Latitude: ").strip()
        lon_str = input("Enter Longitude: ").strip()
        
        try:
            lat = float(lat_str)
            lon = float(lon_str)
        except ValueError:
            print("\nError: Validation failed. Latitude and Longitude must be numeric values.")
            sys.exit(1)
            
        payload = {"location": f"{lat}, {lon}"}
    else:
        print("\nError: Invalid choice. Please run the script again.")
        sys.exit(1)
        
    print("\nAnalyzing location... Please wait.")
    
    try:
        response = requests.post(API_URL, json=payload, timeout=15)
    except requests.exceptions.RequestException:
        print("\nError: Please ensure your Flask app is running on port 5000.")
        sys.exit(1)
        
    if response.status_code == 200:
        data = response.json()
        print_report_card(data)
    else:
        print(f"\nAPI Error (Status Code {response.status_code}):")
        try:
            print(response.json().get('error', 'Unknown Error'))
        except ValueError:
            print(response.text)

if __name__ == "__main__":
    main()
