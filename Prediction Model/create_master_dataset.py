import pandas as pd
import numpy as np
from thefuzz import process, fuzz
import os
import PyPDF2
import re

# ------------- SETTINGS & PATHS -------------
BASE_PATH = '.'

# Define FATA districts that merged into KPK
FATA_DISTRICTS = ['Bajaur', 'Khyber', 'Kurram', 'Mohmand', 'Orakzai', 'North Waziristan', 'South Waziristan']

def get_drainage_mapping():
    """
    Extracts the 1-5 drainage_efficiency_score mapping from the PDF descriptions.
    1 (Very poor drainage): Very High Risk, High Risk
    2 (Poor drainage): Medium-High Risk
    3 (Moderate drainage): Medium Risk
    4 (Good drainage): Low Risk
    5 (Excellent drainage): Very Low, Negligible Risk
    """
    mapping = {}
    pdf_path = os.path.join(BASE_PATH, 'soil type/Soil Texture and Flood Risk - Soil Texture and Flood Risk.pdf')
    
    try:
        reader = PyPDF2.PdfReader(pdf_path)
        text = ''.join([page.extract_text() for page in reader.pages]).split('\n')
        
        for line in text:
            # Match lines like "1Clay High Clay Very High Risk..."
            match = re.match(r'^(\d+)(.+?)(Very High Risk|High Risk|Medium-High Risk|Medium Risk|Low Risk|Very Low Risk|Negligible Risk)', line)
            if match:
                sid = int(match.group(1))
                risk = match.group(3)
                if 'Very High Risk' in risk: score = 1
                elif 'High Risk' in risk and 'Medium' not in risk: score = 1
                elif 'Medium-High Risk' in risk: score = 2
                elif 'Medium Risk' in risk: score = 3
                elif 'Low Risk' in risk and 'Very' not in risk: score = 4
                elif 'Very Low Risk' in risk or 'Negligible' in risk: score = 5
                mapping[sid] = score
    except Exception as e:
        print(f"PDF extraction issue: {e}")
        
    # Safe robust fallback mapping based on the exact PDF content viewed previously
    if not mapping or len(mapping) < 12:
        mapping = {
            1:1,  # Very High Risk
            2:1,  # High Risk
            3:1,  # High Risk
            4:2,  # Medium-High
            5:2,  # Medium-High
            6:3,  # Medium
            7:3,  # Medium
            8:3,  # Medium
            9:3,  # Medium
            10:4, # Low Risk
            11:5, # Very Low Risk
            12:5  # Negligible Risk
        }
    return mapping

def fix_fata(df):
    """
    Correct FATA province entries or FATA districts to 'Khyber Pakhtunkhwa'
    and return the updated dataframe and number of rows affected.
    """
    affected_rows = 0
    
    province_col = next((c for c in df.columns if c.lower() == 'province'), None)
    district_col = next((c for c in df.columns if c.lower() == 'district'), None)
    
    if province_col:
        # FATA province string mapping
        mask = df[province_col].astype(str).str.contains('FATA|Federally Administered', case=False, na=False)
        affected_rows += mask.sum()
        df.loc[mask, province_col] = 'Khyber Pakhtunkhwa'
        
    if province_col and district_col:
        # District level enforcement
        for fd in FATA_DISTRICTS:
            mask = df[district_col].astype(str).str.contains(fd, case=False, na=False) & (df[province_col] != 'Khyber Pakhtunkhwa')
            affected_rows += mask.sum()
            df.loc[mask, province_col] = 'Khyber Pakhtunkhwa'
            
    return df, affected_rows

def standardize_districts(df, master_districts):
    """
    Standardize district names using thefuzz token_sort_ratio
    """
    district_col = next((c for c in df.columns if c.lower() == 'district'), None)
    if not district_col:
        return df
        
    df[district_col] = df[district_col].astype(str).str.strip().str.title()
    
    unique_ds = df[district_col].unique()
    mapping = {}
    for d in unique_ds:
        # Explicit override for D.I. Khan to prevent matching issues
        if 'D.I' in d or 'Dera Ismail' in d:
            target = next((m for m in master_districts if 'Dera Ismail' in m), 'Dera Ismail Khan District')
            mapping[d] = target
        else:
            best_match, score = process.extractOne(d, master_districts, scorer=fuzz.token_sort_ratio)
            if score > 85:
                mapping[d] = best_match
            else:
                mapping[d] = d
                
    df[district_col] = df[district_col].map(mapping).fillna(df[district_col])
    return df

def main():
    print("Loading Base Data (Flood Extent)...")
    base_df = pd.read_csv('flood extent/flood_daily_fixed.csv')
    base_df['date'] = pd.to_datetime(base_df['date'])
    
    # Establish Master Districts Set
    base_df, fata_rows_base = fix_fata(base_df)
    master_districts = base_df['district'].unique().tolist()
    
    master_df = base_df.copy()
    
    print("Loading Environmental & Meteorological Data...")
    ndvi = pd.read_csv('NDVI daily/ndvi_daily_clean.csv')
    rainfall = pd.read_csv('Rainfall daily/rainfall_daily_clean.csv')
    snow = pd.read_csv('snow Cover land daily/snow_cover_daily_fixed.csv')
    temp = pd.read_excel('temp daily/Daily_MaxTemp_of_Pakistan_2017_2025.xlsx')
    
    # Format cols for temp
    temp = temp.rename(columns={'Province': 'province', 'District': 'district', 'Date': 'date', 'Temp_C': 'temp_c', 'Year':'year'})
    
    # Fix FATA
    total_fata_fixed = fata_rows_base
    for ds in [ndvi, rainfall, snow, temp]:
        ds, f_rows = fix_fata(ds)
        total_fata_fixed += f_rows
        
    print(f"Total FATA rows successfully mapped to KP across datasets: {total_fata_fixed}")
    
    # Formatting and Standardizing districts
    for ds in [ndvi, rainfall, snow, temp]:
        ds['date'] = pd.to_datetime(ds['date'])
        ds = standardize_districts(ds, master_districts)
        
    print("Merging Spatial/Temporal datasets...")
    # Join variables
    master_df = master_df.set_index(['date', 'district'])
    
    ndvi = ndvi.set_index(['date', 'district'])[['ndvi_value']]
    rainfall = rainfall.set_index(['date', 'district'])[['rainfall_mm', 'rainfall_3day_rolling_mm', 'rainfall_7day_rolling_mm']]
    snow = snow.set_index(['date', 'district'])[['snow_cover_pct', 'snow_present']]
    temp = temp.set_index(['date', 'district'])[['temp_c']]
    
    master_df = master_df.join(ndvi, how='left')
    master_df = master_df.join(rainfall, how='left')
    master_df = master_df.join(snow, how='left')
    master_df = master_df.join(temp, how='left')
    
    master_df = master_df.reset_index()
    master_df = master_df.sort_values(by=['district', 'date'])
    
    print("Interpolating and Forward-filling Gaps...")
    # Fill temporal gaps per district
    for col in ['temp_c', 'rainfall_mm', 'rainfall_3day_rolling_mm', 'rainfall_7day_rolling_mm']:
        master_df[col] = master_df.groupby('district')[col].transform(lambda x: x.interpolate(method='linear').ffill().bfill())
        
    for col in ['ndvi_value', 'snow_cover_pct', 'snow_present']:
        master_df[col] = master_df.groupby('district')[col].transform(lambda x: x.ffill().bfill())
        
    print("Handling Outliers...")
    master_df['temp_c'] = master_df['temp_c'].clip(upper=60.0)
    master_df['rainfall_mm'] = master_df['rainfall_mm'].clip(lower=0.0)
    master_df['ndvi_value'] = master_df['ndvi_value'].clip(lower=-1.0, upper=1.0)
    
    print("Merging Static Data...")
    soil = pd.read_csv('soil type/soil_types_clean.csv')
    topo = pd.read_csv('topology + soil oc/topography_landcover_clean.csv')
    
    soil, fr1 = fix_fata(soil)
    topo, fr2 = fix_fata(topo)
    total_fata_fixed += (fr1 + fr2)
    
    soil = standardize_districts(soil, master_districts)
    topo = standardize_districts(topo, master_districts)
    
    # Calculate Drainage score
    drainage_map = get_drainage_mapping()
    if 'soil_texture_id_raw' in soil.columns:
        soil['drainage_efficiency_score'] = soil['soil_texture_id_raw'].map(drainage_map)
    else:
        soil['drainage_efficiency_score'] = soil['soil_texture_id'].round().map(drainage_map)
        
    # Drop duplicates in static features before merging
    soil = soil.drop(columns=['province'], errors='ignore')
    topo = topo.drop(columns=['province', 'lat', 'lon'], errors='ignore')
    
    master_df = master_df.merge(soil, on='district', how='left')
    master_df = master_df.merge(topo, on='district', how='left')
    
    print("Merging Hydrological Broadcasters...")
    dam = pd.read_csv('dam levels daily/dam_level_daily_clean.csv')
    river = pd.read_csv('Rivers stations daily/river_stations_daily_fixed.csv')
    
    dam['date'] = pd.to_datetime(dam['date'])
    river['date'] = pd.to_datetime(river['date'])
    
    dam = dam.set_index('date')
    river = river.set_index('date')
    
    master_df = master_df.set_index('date')
    master_df = master_df.join(dam, how='left', rsuffix='_dam')
    
    river = river.drop(columns=['year', 'month', 'day'], errors='ignore')
    master_df = master_df.join(river, how='left')
    
    master_df = master_df.reset_index()
    
    # Drop districts/rows that completely failed to match any meteorological/static data
    master_df = master_df.dropna()
    
    # Validate result
    print("Exporting final results...")
    master_df.to_csv('master_flood_data.csv', index=False)
    
    # Save a summary txt
    with open('summary_report.txt', 'w') as f:
        f.write(f"Total rows aligned for FATA-KPK transition: {total_fata_fixed}\n")
        f.write(f"Final Output DataFrame shape: {master_df.shape}\n")
        null_counts = master_df.isnull().sum()
        if null_counts.sum() > 0:
            f.write(f"Remaining Missing Values:\n{null_counts[null_counts>0]}\n")
        else:
            f.write("Remaining Missing Values: 0\n")
            
    print("Execution Completed. Check master_flood_data.csv and summary_report.txt")

if __name__ == '__main__':
    main()
