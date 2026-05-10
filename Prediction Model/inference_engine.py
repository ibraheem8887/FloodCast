import pandas as pd
import numpy as np
import requests
import joblib
import datetime
import os
import re
import json
from scipy.spatial import cKDTree
from thefuzz import process

# Path Constants
MODEL_PATH = 'flood_model.pkl'
FEATURES_PATH = 'feature_columns.pkl'
MASTER_STATIC_DATA = 'master_flood_data.csv'
TOPO_DATA = 'topology + soil oc/topography_landcover_clean.csv'

def haversine(lat1, lon1, lat2, lon2):
    """Calculate the great circle distance in km between two points on the earth."""
    R = 6371.0
    lat1, lon1, lat2, lon2 = map(np.radians, [lat1, lon1, lat2, lon2])
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = np.sin(dlat/2)**2 + np.cos(lat1) * np.cos(lat2) * np.sin(dlon/2)**2
    c = 2 * np.arcsin(np.sqrt(a))
    return R * c

class InferenceEngine:
    def __init__(self):
        self.model = joblib.load(MODEL_PATH)
        self.feature_columns = joblib.load(FEATURES_PATH)
        
        self.master_df = pd.read_csv(MASTER_STATIC_DATA, low_memory=False)
        self.topo_df = pd.read_csv(TOPO_DATA)
        self._build_static_lookups()
        self._build_spatial_kdtree()

    def _build_spatial_kdtree(self):
        # Extract unique cluster centers for KDTree logic
        self.topo_grouped = self.topo_df.groupby('district')[['lat', 'lon']].mean().reset_index()
        self.tree_coords = self.topo_grouped[['lat', 'lon']].values
        self.tree = cKDTree(self.tree_coords)

    def _build_static_lookups(self):
        static_cols = ['district', 'drainage_efficiency_score', 'elevation_mean_m', 'slope_mean_deg', 'district_area_deg2', 'ndvi_value', 'snow_cover_pct', 'soil_texture_name']
        available_cols = [c for c in static_cols if c in self.master_df.columns]
        self.static_db = self.master_df[available_cols].drop_duplicates(subset=['district']).set_index('district')
        
        self.master_df['date'] = pd.to_datetime(self.master_df['date'])
        self.master_df['month'] = self.master_df['date'].dt.month
        hydro_cols = ['month', 'tarbela_water_level_ft', 'river_total_inflow_cusecs', 'mangla_water_level_ft']
        self.hydro_baseline = self.master_df[hydro_cols].groupby('month').mean()

    def resolve_location(self, query):
        """Resolves input query to coordinates and returns closest KDTree static district."""
        is_coord = re.match(r"^\s*(-?\d+(\.\d+)?)\s*,\s*(-?\d+(\.\d+)?)\s*$", query)
        if is_coord:
            input_lat = float(is_coord.group(1))
            input_lon = float(is_coord.group(3))
        else:
            url = f"https://geocoding-api.open-meteo.com/v1/search?name={query}&count=1&format=json"
            response = requests.get(url).json()
            if 'results' not in response or len(response['results']) == 0:
                raise ValueError(f"Location query '{query}' failed geocoding.")
            res = response['results'][0]
            input_lat, input_lon = res['latitude'], res['longitude']
            
        dist, idx = self.tree.query([[input_lat, input_lon]], k=1)
        found_row = self.topo_grouped.iloc[idx[0]]
        raw_topo_district = found_row['district']
        found_lat = found_row['lat']
        found_lon = found_row['lon']
        
        master_districts = self.static_db.index.tolist()
        final_district, _ = process.extractOne(raw_topo_district, master_districts)
        
        distance_km = haversine(input_lat, input_lon, found_lat, found_lon)
        return final_district, input_lat, input_lon, distance_km

    def fetch_weather_pipeline(self, lat, lon):
        f_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&daily=temperature_2m_max,precipitation_sum&timezone=auto&past_days=7&forecast_days=7"
        data = requests.get(f_url).json()
        
        daily = data['daily']
        df = pd.DataFrame({
            'date': pd.to_datetime(pd.Series(daily['time'])).dt.date,
            'temp_c': daily['temperature_2m_max'],
            'rainfall_mm': daily['precipitation_sum']
        })
        
        df['rainfall_3day_rolling_mm'] = df['rainfall_mm'].rolling(window=3).sum()
        df['rainfall_7day_rolling_mm'] = df['rainfall_mm'].rolling(window=7).sum()
        
        df['rainfall_3day_rolling_mm'] = df['rainfall_3day_rolling_mm'].fillna(df['rainfall_mm'])
        df['rainfall_7day_rolling_mm'] = df['rainfall_7day_rolling_mm'].fillna(df['rainfall_mm'])
        
        today = datetime.date.today()
        return df[df['date'] >= today].reset_index(drop=True)

    def evaluate_risk(self, display_district, forecast_df):
        static_features = self.static_db.loc[display_district].to_dict()
        current_month = datetime.date.today().month
        hydro_features = self.hydro_baseline.loc[current_month].to_dict()
        
        predictions = []
        for idx, row in forecast_df.iterrows():
            f_dict = {
                'temp_c': row['temp_c'],
                'rainfall_mm': row['rainfall_mm'],
                'rainfall_3day_rolling_mm': row['rainfall_3day_rolling_mm'],
                'rainfall_7day_rolling_mm': row['rainfall_7day_rolling_mm'],
                'is_monsoon_season': 1 if row['date'].month in [7, 8, 9] else 0
            }
            
            rain_trend = row['rainfall_7day_rolling_mm']
            hydro_multiplier = 1.0 + (rain_trend / 200.0) 
            
            f_dict['tarbela_water_level_ft'] = hydro_features['tarbela_water_level_ft']
            f_dict['river_total_inflow_cusecs'] = hydro_features['river_total_inflow_cusecs'] * hydro_multiplier
            f_dict['mangla_water_level_ft'] = hydro_features['mangla_water_level_ft']
            
            f_dict.update(static_features)
            vec = pd.DataFrame([f_dict])[self.feature_columns]
            
            prob = self.model.predict_proba(vec)[0][1]
            status = 1 if prob >= 0.5 else 0
            
            predictions.append({
                'day': idx + 1,
                'date': str(row['date']),
                'temp_c': float(row['temp_c']),
                'rainfall_mm': float(row['rainfall_mm']),
                'probability': float(prob),
                'status': int(status)
            })
            
        return predictions, static_features

    def get_risk_level(self, prob):
        if prob >= 0.8: return "Extreme"
        if prob >= 0.5: return "High"
        if prob >= 0.2: return "Medium"
        return "Low"

    def process_query(self, query):
        try:
            final_district, lat, lon, dist_km = self.resolve_location(query)
            forecast_df = self.fetch_weather_pipeline(lat, lon)
            predictions, static_features = self.evaluate_risk(final_district, forecast_df)
            
            day_1 = predictions[0]
            
            seven_day_forecast = []
            for p in predictions:
                seven_day_forecast.append({
                    "day": p['day'],
                    "date": p['date'],
                    "flood_probability": float(p['probability']),
                    "rainfall_forecast_mm": float(p['rainfall_mm']),
                    "temp_forecast_c": float(p['temp_c'])
                })
            
            response = {
                "location_metadata": {
                    "input_query": query,
                    "matched_district": final_district,
                    "match_distance_km": float(round(dist_km, 2)),
                    "coordinates": {"lat": float(lat), "lon": float(lon)}
                },
                "day_1_prediction": {
                    "status": day_1['status'],
                    "confidence_score": float(day_1['probability']),
                    "risk_level": self.get_risk_level(day_1['probability']),
                    "rainfall_mm": day_1['rainfall_mm'],
                    "temp_c": day_1['temp_c']
                },
                "seven_day_forecast": seven_day_forecast,
                "static_features_used": {
                    "soil_type": static_features.get('soil_texture_name', 'Unknown'),
                    "drainage_score": int(static_features.get('drainage_efficiency_score', 0)),
                    "elevation_m": float(static_features.get('elevation_mean_m', 0.0))
                }
            }
            return json.dumps(response, indent=2)
            
        except Exception as e:
            return json.dumps({"error": str(e)}, indent=2)

if __name__ == '__main__':
    # Test JSON output 
    engine = InferenceEngine()
    print("Testing spatial mapping and JSON standard for: '31.418, 73.079' (Faisalabad cluster)")
    res = engine.process_query("31.418, 73.079")
    print("\n" + res)
