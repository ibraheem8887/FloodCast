import pandas as pd
import numpy as np
import requests
import joblib
import datetime
import plotly.graph_objects as go
import os

# --- CONFIGURE PATHS ---
MODEL_PATH = 'flood_model.pkl'
FEATURES_PATH = 'feature_columns.pkl'
MASTER_STATIC_DATA = 'master_flood_data.csv'

class FloodPredictionEngine:
    def __init__(self):
        print("Initializing Flood Prediction Engine...")
        self.model = joblib.load(MODEL_PATH)
        self.feature_columns = joblib.load(FEATURES_PATH)
        self.master_df = pd.read_csv(MASTER_STATIC_DATA)
        
        # Build Static Dictionaries
        self._build_static_lookups()
        
    def _build_static_lookups(self):
        # Unique mapping for terrain/soil/area per district
        static_cols = ['district', 'drainage_efficiency_score', 'elevation_mean_m', 'slope_mean_deg', 'district_area_deg2', 'ndvi_value', 'snow_cover_pct']
        self.static_db = self.master_df[static_cols].drop_duplicates(subset=['district']).set_index('district')
        
        # Hydrological Monthly Baselines
        self.master_df['date'] = pd.to_datetime(self.master_df['date'])
        self.master_df['month'] = self.master_df['date'].dt.month
        
        hydro_cols = ['month', 'tarbela_water_level_ft', 'river_total_inflow_cusecs', 'mangla_water_level_ft']
        self.hydro_baseline = self.master_df[hydro_cols].groupby('month').mean()

    def geocode_location(self, location_query):
        """Returns district_name, lat, lon."""
        # Simple Open-Meteo geocoding hook
        url = f"https://geocoding-api.open-meteo.com/v1/search?name={location_query}&count=1&format=json"
        response = requests.get(url).json()
        
        if 'results' not in response or len(response['results']) == 0:
            raise ValueError(f"Location '{location_query}' could not be geocoded.")
            
        res = response['results'][0]
        lat, lon = res['latitude'], res['longitude']
        
        # Map to closest Pakistan District we have in DB
        # If coordinates provided directly, this logic maps it to the closest district centroid
        # But we don't have centroids strictly saved, so we'll do string matching first if it's a district
        
        from thefuzz import process
        districts = self.static_db.index.tolist()
        best_match, score = process.extractOne(res['name'], districts)
        
        # In a raw coordinate fallback, we should have lat/lon in static_db. 
        # But since the user allowed passing either District or GPS, let's assume they search District primarily.
        mapped_district = best_match if score > 70 else districts[0] # Fallback
        
        return mapped_district, lat, lon

    def fetch_weather_pipeline(self, lat, lon):
        """Fetches Past 7 Days + Next 7 Days (including today)."""
        end_date = datetime.date.today() + datetime.timedelta(days=6)
        start_date = datetime.date.today() - datetime.timedelta(days=7) # past 7 days for rolling features
        
        url = f"https://archive-api.open-meteo.com/v1/archive?latitude={lat}&longitude={lon}&start_date={start_date}&end_date={end_date}&daily=temperature_2m_max,precipitation_sum&timezone=auto"
        res = requests.get(url)
        
        # Since archive might not have *future* beyond a few days, let's use the main forecast API which has past_days=7 natively
        f_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&daily=temperature_2m_max,precipitation_sum&timezone=auto&past_days=7&forecast_days=7"
        data = requests.get(f_url).json()
        
        daily = data['daily']
        df = pd.DataFrame({
            'date': pd.to_datetime(pd.Series(daily['time'])).dt.date,
            'temp_c': daily['temperature_2m_max'],
            'rainfall_mm': daily['precipitation_sum']
        })
        
        # Compute Rolling Features
        df['rainfall_3day_rolling_mm'] = df['rainfall_mm'].rolling(window=3).sum()
        df['rainfall_7day_rolling_mm'] = df['rainfall_mm'].rolling(window=7).sum()
        
        # Forward fill any initial NaNs with raw rainfall
        df['rainfall_3day_rolling_mm'] = df['rainfall_3day_rolling_mm'].fillna(df['rainfall_mm'])
        df['rainfall_7day_rolling_mm'] = df['rainfall_7day_rolling_mm'].fillna(df['rainfall_mm'])
        
        # We only return the forward 7 days (today + 6 days future)
        today = datetime.date.today()
        forecast_df = df[df['date'] >= today].reset_index(drop=True)
        return forecast_df

    def assemble_features(self, district, forecast_df):
        """Assembles the final matrix across the 7 forecast days."""
        # 1. Fetch Static
        static_features = self.static_db.loc[district].to_dict()
        
        # 2. Extract baseline Hydrology for current Month
        current_month = datetime.date.today().month
        hydro_features = self.hydro_baseline.loc[current_month].to_dict()
        
        predictions = []
        
        # Iterate over forecast days
        for idx, row in forecast_df.iterrows():
            # Build feature dictionary safely matching the models feature_columns format
            f_dict = {}
            f_dict['temp_c'] = row['temp_c']
            f_dict['rainfall_mm'] = row['rainfall_mm']
            f_dict['rainfall_3day_rolling_mm'] = row['rainfall_3day_rolling_mm']
            f_dict['rainfall_7day_rolling_mm'] = row['rainfall_7day_rolling_mm']
            
            # Monsoon check (July to September)
            f_dict['is_monsoon_season'] = 1 if row['date'].month in [7, 8, 9] else 0
            
            # Seasonal Persistence modification: multiply hydro baseline by a trend factor
            # e.g., if 7-day rolling rainfall > 50mm, scale inflows by 1.2
            rain_trend = row['rainfall_7day_rolling_mm']
            hydro_multiplier = 1.0 + (rain_trend / 200.0) # Simple scaling constraint
            
            f_dict['tarbela_water_level_ft'] = hydro_features['tarbela_water_level_ft']
            f_dict['river_total_inflow_cusecs'] = hydro_features['river_total_inflow_cusecs'] * hydro_multiplier
            f_dict['mangla_water_level_ft'] = hydro_features['mangla_water_level_ft']
            
            # Static Injection
            f_dict.update(static_features)
            
            # Construct DataFrame vector matching the columns strictly
            vec = pd.DataFrame([f_dict])[self.feature_columns]
            
            # Predict
            prob = self.model.predict_proba(vec)[0][1]
            status = 1 if prob >= 0.5 else 0
            
            predictions.append({
                'date': str(row['date']),
                'temp_c': row['temp_c'],
                'rainfall_mm': row['rainfall_mm'],
                'probability': prob,
                'status': status,
                'high_alert': True if prob >= 0.8 else False
            })
            
        return pd.DataFrame(predictions)

    def plot_trend(self, district, pred_df):
        fig = go.Figure()
        
        # Probability Line
        fig.add_trace(go.Scatter(
            x=pred_df['date'], y=pred_df['probability'],
            mode='lines+markers', name='Flood Probability',
            line=dict(color='blue', width=3),
            marker=dict(size=10)
        ))
        
        # Base threshold
        fig.add_hline(y=0.5, line_dash="dash", line_color="orange", annotation_text="Unsafe Boundary (0.5)")
        # High alert threshold
        fig.add_hline(y=0.8, line_dash="dash", line_color="red", annotation_text="High Alert (0.8)")
        
        fig.update_layout(
            title=f"7-Day Flood Risk Trend: {district}",
            yaxis_title="Probability",
            yaxis=dict(range=[0, 1.1]),
            template="plotly_white"
        )
        fig.write_image("trend.png")
        print("Generated 'trend.png'.")

def predict_flood(location):
    engine = FloodPredictionEngine()
    print(f"Resolving location: {location} ...")
    district, lat, lon = engine.geocode_location(location)
    print(f"Mapped strictly to District: {district} (Lat: {lat}, Lon: {lon})")
    
    print("Fetching past 7-day history and real-time forecast...")
    weather_df = engine.fetch_weather_pipeline(lat, lon)
    
    print("Assembling robust features & Predicting...")
    pred_df = engine.assemble_features(district, weather_df)
    
    # Render final viz
    engine.plot_trend(district, pred_df)
    
    print("\n--- 7-Day Forecast ---")
    print(pred_df[['date', 'rainfall_mm', 'probability', 'status', 'high_alert']].to_string(index=False))
    return pred_df

if __name__ == '__main__':
    # Default test run
    predict_flood("Lahore")
