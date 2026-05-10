import pandas as pd
import numpy as np
import requests
import joblib
import datetime
import plotly.graph_objects as go
import os
import re
from scipy.spatial import cKDTree
from tabulate import tabulate
from colorama import Fore, Style, init

init(autoreset=True)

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

class InteractiveFloodPredictor:
    def __init__(self):
        print(f"{Fore.CYAN}Initializing Interactive Flood Prediction Engine...{Style.RESET_ALL}")
        self.model = joblib.load(MODEL_PATH)
        self.feature_columns = joblib.load(FEATURES_PATH)
        
        self.master_df = pd.read_csv(MASTER_STATIC_DATA, low_memory=False)
        self.topo_df = pd.read_csv(TOPO_DATA)
        self._build_static_lookups()
        self._build_spatial_kdtree()
        
    def _build_spatial_kdtree(self):
        # Extract Lat/Lon mapping from topology
        # Average Lat/Lon if multiple components per district
        self.topo_grouped = self.topo_df.groupby('district')[['lat', 'lon']].mean().reset_index()
        
        # Build cKDTree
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
        """Resolves Name/Coords -> Uses KDTree to find closest static District"""
        is_coord = re.match(r"^\s*(-?\d+(\.\d+)?)\s*,\s*(-?\d+(\.\d+)?)\s*$", query)
        
        if is_coord:
            input_lat = float(is_coord.group(1))
            input_lon = float(is_coord.group(3))
        else:
            # Geocode with Open-Meteo
            url = f"https://geocoding-api.open-meteo.com/v1/search?name={query}&count=1&format=json"
            response = requests.get(url).json()
            if 'results' not in response or len(response['results']) == 0:
                raise ValueError(f"Could not locate '{query}'. Please check the spelling.")
            res = response['results'][0]
            input_lat, input_lon = res['latitude'], res['longitude']
            
        # KDTree spatial lookup
        dist, idx = self.tree.query([[input_lat, input_lon]], k=1)
        found_row = self.topo_grouped.iloc[idx[0]]
        best_district = found_row['district']
        found_lat = found_row['lat']
        found_lon = found_row['lon']
        
        # We also need to map this extracted raw topo string securely onto the master dataframe's exact format
        raw_topo_district = best_district
        from thefuzz import process
        master_districts = self.static_db.index.tolist()
        final_district, _ = process.extractOne(raw_topo_district, master_districts)
        
        true_dist_km = haversine(input_lat, input_lon, found_lat, found_lon)
        
        print("\n" + "~"*40)
        print(f"Input Coords: [{input_lat:.4f}, {input_lon:.4f}] -> Closest District Found: {final_district} (Distance: {true_dist_km:.1f} km)")
        if true_dist_km > 50.0:
            print(f"{Fore.YELLOW}⚠️ WARNING: The provided location is more than 50km away from the center of {final_district}. Spatial terrain attributes may be inaccurate.{Style.RESET_ALL}")
        print("~"*40 + "\n")
        
        return final_district, input_lat, input_lon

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
        forecast_df = df[df['date'] >= today].reset_index(drop=True)
        return forecast_df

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
                'date': str(row['date']),
                'temp_c': row['temp_c'],
                'rainfall_mm': row['rainfall_mm'],
                'probability': prob,
                'status': status,
                'high_alert': True if prob >= 0.8 else False
            })
            
        return pd.DataFrame(predictions), static_features

    def produce_insights_graph(self, print_name, pred_df):
        fig = go.Figure()
        
        # Base Probability Curve
        fig.add_trace(go.Scatter(
            x=pred_df['date'], y=pred_df['probability'],
            mode='lines+markers', name='Flood Probability',
            line=dict(color='#8884d8', width=3),
            marker=dict(size=10, color='black'),
            hoverinfo='text',
            hovertext=[f"Risk: {p*100:.1f}%" for p in pred_df['probability']]
        ))
        
        # Transparent lower bound line representing 0.5 Threshold
        fig.add_trace(go.Scatter(
            x=pred_df['date'], y=[0.5] * len(pred_df),
            mode='lines', line=dict(width=0), showlegend=False, hoverinfo='skip'
        ))
        
        # Curve explicitly clipped above 0.5 to shade Red
        clipped_y = np.clip(pred_df['probability'], 0.5, 1.0)
        fig.add_trace(go.Scatter(
            x=pred_df['date'], y=clipped_y,
            mode='lines', line=dict(width=0),
            fill='tonexty', fillcolor='rgba(255, 0, 0, 0.4)',
            name='Critical Danger Zone', hoverinfo='skip'
        ))
        
        # The 'Truth Lines'
        fig.add_hline(y=0.5, line_dash="dash", line_color="orange", annotation_text="Danger Threshold (0.5)")
        fig.add_hline(y=0.8, line_dash="dash", line_color="red", annotation_text="High Alert (0.8)")
        
        fig.update_layout(
            title=f"7-Day Active Flood Trend: {print_name}",
            title_font=dict(size=22),
            yaxis_title="Probability Curve",
            yaxis=dict(range=[0, 1.05], tickformat=".0%"),
            xaxis_title="Date",
            template="plotly_white",
            showlegend=True,
            legend=dict(yanchor="top", y=0.99, xanchor="left", x=0.01)
        )
        fig.show()

def run_interactive_loop():
    engine = InteractiveFloodPredictor()
    print("\n" + "="*60)
    print(f"{Fore.BLUE}{Style.BRIGHT}🌊 Live Flood Prediction Sandbox 🌊{Style.RESET_ALL}")
    print("="*60 + "\n")
    
    while True:
        try:
            query = input(f"{Style.BRIGHT}Enter District Name (e.g., Lahore) or Coordinates (Lat, Lon): {Style.RESET_ALL}")
            if query.lower() in ['exit', 'quit', 'q']:
                break
                
            if not query.strip():
                continue
                
            district, lat, lon = engine.resolve_location(query)
            
            # Param Clarification
            print(f"{Fore.CYAN}\n[SYSTEM NOTE] Assembling Predictive Vector...{Style.RESET_ALL}")
            print(f"- Fetching Live Rainfall & Temp for '{district}' from Open-Meteo API.")
            print(f"- Extracting Environment (Soil, Elevation) securely from master_flood_data.csv.")
            print(f"- Merging Regional River Baseline Constraints.\n")
            
            weather_df = engine.fetch_weather_pipeline(lat, lon)
            pred_df, static_features = engine.evaluate_risk(district, weather_df)
            
            drainage_score = static_features.get('drainage_efficiency_score', 'N/A')
            elev = static_features.get('elevation_mean_m', 'N/A')
            soil = static_features.get('soil_texture_name', 'N/A')
            
            print("-" * 50)
            print(f"{Style.BRIGHT}Static Geographic Profiling{Style.RESET_ALL}")
            print(f"Drainage Efficiency (1-5): {drainage_score}")
            print(f"Mean Elevation: {elev:.1f} meters")
            print(f"Predominant Soil Composition: {soil}")
            print("-" * 50 + "\n")
            
            # Assemble Display Table
            table_data = []
            for i, row in pred_df.iterrows():
                prob = row['probability']
                pct = prob * 100
                day_str = f"Day {i+1}"
                
                # Binary Status String
                status_str = f"{Fore.RED}Status: UNSAFE{Style.RESET_ALL}" if row['status'] == 1 else f"{Fore.GREEN}Status: SAFE{Style.RESET_ALL}"
                
                alert_str = ""
                if row['high_alert']:
                    alert_str = rf"{Fore.RED}⚠️ HIGH ALERT: EVACUATION RECOMMENDED{Style.RESET_ALL}"
                    
                table_row = [day_str, str(row['date']), f"{row['rainfall_mm']:.1f}", f"Flood Risk: {pct:.1f}%", status_str, alert_str]
                table_data.append(table_row)
            
            print(tabulate(table_data, headers=["Day", "Date", "Rain (mm)", "Prediction", "Status", "Alerts"], tablefmt="fancy_grid"))
            
            engine.produce_insights_graph(district, pred_df)
            
            print("\n" + "~"*60)
            again = input(f"Search again? (y/n) [default: y]: ")
            if again.lower() in ['n', 'no']:
                break
            print("\n")
            
        except Exception as e:
            print(f"{Fore.RED}\nError encountered: {e}{Style.RESET_ALL}")
            print("Please try again.")
            print("\n")
            
if __name__ == '__main__':
    run_interactive_loop()
