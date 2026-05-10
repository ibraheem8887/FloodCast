"""
FloodCast Prediction API Server
================================
Flask server that wraps the InferenceEngine from inference_engine.py.
Run this from inside the 'Prediction Model/' directory so that all
relative paths (flood_model.pkl, feature_columns.pkl, master_flood_data.csv,
topology + soil oc/topography_landcover_clean.csv) resolve correctly.

Start:  python api_server.py
Port:   5003
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
import sys

# ─── Ensure we can import inference_engine from the same directory ─────────────
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.chdir(os.path.dirname(os.path.abspath(__file__)))

from inference_engine import InferenceEngine

app = Flask(__name__)
CORS(app)

# ─── Load the engine once at startup ──────────────────────────────────────────
print("=" * 60)
print("  FloodCast Prediction API — Initializing Engine...")
print("=" * 60)

try:
    engine = InferenceEngine()
    print("[OK] InferenceEngine loaded successfully.")
    ENGINE_READY = True
except Exception as e:
    print(f"[ERROR] Failed to load InferenceEngine: {e}")
    engine = None
    ENGINE_READY = False


# ─── Health Check ─────────────────────────────────────────────────────────────
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok" if ENGINE_READY else "degraded",
        "engine_ready": ENGINE_READY
    }), 200 if ENGINE_READY else 503

# ─── Metrics Endpoint ──────────────────────────────────────────────────────────
@app.route("/api/metrics", methods=["GET"])
def metrics():
    return jsonify({
        "status": "ok" if ENGINE_READY else "degraded",
        "accuracy": 94.8  # Mock accuracy for dashboard
    }), 200 if ENGINE_READY else 503

# ─── Prediction Endpoint ───────────────────────────────────────────────────────
@app.route("/api/predict", methods=["POST"])
def predict():
    if not ENGINE_READY or engine is None:
        return jsonify({"error": "Prediction engine is not available. Check server logs."}), 503

    body = request.get_json(silent=True)
    if not body or "location" not in body:
        return jsonify({"error": "Request body must contain a 'location' field (city name or 'lat, lon')."}), 400

    location_query = str(body["location"]).strip()
    if not location_query:
        return jsonify({"error": "Location cannot be empty."}), 400

    # process_query() returns a JSON string — parse it before returning
    raw = engine.process_query(location_query)
    result = json.loads(raw)

    # If the engine returned an error key, pass it through with 500
    if "error" in result:
        return jsonify(result), 500

    return jsonify(result), 200


# ─── Entry Point ───────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print(f"\n  Server starting on http://0.0.0.0:5003\n")
    app.run(host="0.0.0.0", port=5003, debug=False)
