from flask import Flask, request, jsonify
from flask_cors import CORS
from suitability_engine import SuitabilityEngine
import os

app = Flask(__name__)
CORS(app)

# Initialize the engine
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASETS_DIR = os.path.join(BASE_DIR, "datasets", "datasets")

engine = SuitabilityEngine(DATASETS_DIR)

@app.route('/api/suitability', methods=['POST'])
def check_suitability():
    data = request.get_json()
    
    if not data or ('location' not in data and 'district' not in data):
        return jsonify({"error": "Missing 'location' in request body."}), 400
        
    location = data.get('location') or data.get('district')
    
    try:
        result = engine.evaluate_location(location)
        
        if "error" in result:
            return jsonify(result), 404
            
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5002)
