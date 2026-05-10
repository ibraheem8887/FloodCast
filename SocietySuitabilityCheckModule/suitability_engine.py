import pandas as pd
import os
import math
import re
import requests
from geopy.geocoders import Nominatim

class SuitabilityEngine:
    def __init__(self, data_dir):
        self.data_dir = data_dir
        self.geolocator = Nominatim(user_agent="floodcast_suitability_engine")
        
        # Load Topography data
        topo_path = os.path.join(data_dir, "datasets floodcast", "topology + soil oc", "Pakistan_Topography_Soil_Landcover_By_District.csv")
        self.df_topo = pd.read_csv(topo_path)
        
        # Load Soil data
        soil_path = os.path.join(data_dir, "datasets floodcast", "soil type", "Pakistan_District_Soil_Types.csv")
        self.df_soil = pd.read_csv(soil_path)
        
        # Load Rainfall data
        rain_path = os.path.join(data_dir, "datasets floodcast", "Rainfall daily", "Pakistan_Daily_Rainfall_Master_2015_2025.csv")
        self.df_rain = pd.read_csv(rain_path)
        self.df_rain['Formatted_Date'] = pd.to_datetime(self.df_rain['Formatted_Date'])

        # Extreme threshold is now 30mm instead of 50mm
        extreme_rain = self.df_rain[self.df_rain['Rainfall_mm'] > 30]
        extreme_yearly = extreme_rain.groupby(['District', 'Year']).size().reset_index(name='count')
        num_years = self.df_rain['Year'].nunique()
        self.extreme_event_avg = extreme_yearly.groupby('District')['count'].sum() / num_years

    def _parse_location(self, location_str):
        coord_pattern = r'^[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)$'
        if re.match(coord_pattern, location_str.strip()):
            return [float(x.strip()) for x in location_str.split(',')]
        return None

    def _reverse_geocode(self, lat, lon):
        try:
            # Force English Language
            location = self.geolocator.reverse((lat, lon), exactly_one=True, language='en')
            if location and 'address' in location.raw:
                address = location.raw['address']
                raw_district = address.get('state_district') or address.get('county') or address.get('city') or address.get('town')
                if raw_district:
                    # Strip 'District', 'Division', etc.
                    clean_district = re.sub(r'(?i)\b(District|Division|Tehsil|City|Town)\b', '', raw_district).strip()
                    return clean_district
        except Exception:
            pass
        return None

    def _get_topography_score(self, district):
        matched = self.df_topo[self.df_topo['District'].str.lower().str.contains(district.lower(), na=False)]
        if matched.empty:
            return None
        
        elev = matched.iloc[0]['Elevation_Mean_m']
        slope = matched.iloc[0]['slope_mean_degree']
        
        if elev < 50:
            elev_score = 10
        elif elev < 250:
            elev_score = 7
        else:
            elev_score = 0
            
        if slope < 2:
            slope_score = 10
        elif slope <= 5:
            slope_score = 5
        else:
            slope_score = 0
            
        topo_score = (elev_score + slope_score) / 2.0
        
        # Elevation Penalty Rule
        if elev < 250:
            topo_score = max(topo_score, 7.0)
            
        return topo_score

    def _get_soil_score(self, district):
        matched = self.df_soil[self.df_soil['District'].str.lower().str.contains(district.lower(), na=False)]
        if matched.empty:
            return None
            
        soil_id = round(matched.iloc[0]['Soil_Texture_ID'])
        
        if soil_id == 1:
            return 10
        elif soil_id in [2, 3]:
            return 8
        elif soil_id in [4, 5]:
            return 6
        elif soil_id in [6, 7, 8, 9]:
            return 4
        elif soil_id == 10:
            return 2
        else:
            return 0

    def _get_rainfall_score(self, district):
        matched_districts = [d for d in self.extreme_event_avg.index if district.lower() in d.lower()]
        
        if not matched_districts:
            return None
        
        avg_events = self.extreme_event_avg[matched_districts[0]]
            
        if avg_events > 5:
            return 10
        elif avg_events >= 2:
            return 8
        else:
            return 0
            
    def _fetch_open_meteo_data(self, lat, lon):
        topo_score = 5
        try:
            elev_resp = requests.get(f"https://api.open-meteo.com/v1/elevation?latitude={lat}&longitude={lon}").json()
            if "elevation" in elev_resp and len(elev_resp["elevation"]) > 0:
                elev = elev_resp["elevation"][0]
                if elev < 50:
                    topo_score = 10
                elif elev < 250:
                    topo_score = 7
                else:
                    topo_score = 0
                
                if elev < 250:
                    topo_score = max(topo_score, 7.0)
        except:
            pass

        soil_score = 4 

        rain_score = 5
        try:
            rain_resp = requests.get(f"https://archive-api.open-meteo.com/v1/archive?latitude={lat}&longitude={lon}&start_date=2015-01-01&end_date=2024-12-31&daily=rain_sum").json()
            if "daily" in rain_resp and "rain_sum" in rain_resp["daily"]:
                rain_data = [r for r in rain_resp["daily"]["rain_sum"] if r is not None]
                extreme_days = sum(1 for r in rain_data if r > 30)
                avg_extreme = extreme_days / 10.0
                
                if avg_extreme > 5:
                    rain_score = 10
                elif avg_extreme >= 2:
                    rain_score = 8
                else:
                    rain_score = 0
        except:
            pass

        return topo_score, soil_score, rain_score

    def _calculate_final_score(self, location_name, topo_score, soil_score, rain_score, source="Local CSV"):
        final_score = (topo_score * 0.35) + (soil_score * 0.25) + (rain_score * 0.40)
        
        if final_score < 3.5:
            category = "Safe"
            recommendation = "Location is suitable for construction. Standard foundational guidelines apply."
        elif final_score < 7.0:
            category = "Moderate"
            recommendation = "Location has moderate flood risk. Elevation and proper drainage planning are recommended."
        else:
            category = "Unsafe"
            recommendation = "Location is at high risk of flooding. Construction is not recommended without significant flood mitigation infrastructure."
            
        return {
            "location": location_name,
            "source": source,
            "topography_score": float(topo_score),
            "soil_score": float(soil_score),
            "rainfall_score": float(rain_score),
            "final_score": round(final_score, 2),
            "category": category,
            "recommendation": recommendation
        }

    def evaluate_location(self, location_str):
        coords = self._parse_location(location_str)
        district = None
        lat, lon = None, None

        if coords:
            lat, lon = coords
            district = self._reverse_geocode(lat, lon)
        else:
            district = location_str
            clean_district = re.sub(r'(?i)\b(District|Division|Tehsil|City|Town)\b', '', district).strip()
            district = clean_district

        topo_score, soil_score, rain_score = None, None, None

        if district:
            topo_score = self._get_topography_score(district)
            soil_score = self._get_soil_score(district)
            rain_score = self._get_rainfall_score(district)

        # Fallbacks for missing components using Open-Meteo if coordinates are available
        om_topo, om_soil, om_rain = None, 4, None
        if coords and (topo_score is None or rain_score is None):
            om_topo, om_soil, om_rain = self._fetch_open_meteo_data(lat, lon)

        final_topo = topo_score if topo_score is not None else (om_topo if om_topo is not None else 5.0)
        final_soil = soil_score if soil_score is not None else 4.0
        final_rain = rain_score if rain_score is not None else (om_rain if om_rain is not None else 5.0)

        # Source tag
        source = "Local CSV"
        if (coords and (topo_score is None or rain_score is None)) or (not coords and (topo_score is None)):
            source = "Mixed / Open-Meteo API"
        
        resolved_name = district if district else (f"Coordinates ({lat}, {lon})" if coords else location_str)
        if "District" not in resolved_name and not coords:
            resolved_name += " District"

        return self._calculate_final_score(resolved_name, final_topo, final_soil, final_rain, source=source)

if __name__ == "__main__":
    base_dir = r"C:\Users\kinge\OneDrive\Documents\Semester 8\SocietySuitabilityCheckModule\datasets\datasets"
    engine = SuitabilityEngine(base_dir)
    print(engine.evaluate_location("Islamabad District"))
