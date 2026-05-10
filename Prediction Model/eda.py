import pandas as pd
import os

paths = [
    'dam levels daily/dam_level_daily_clean.csv',
    'flood extent/flood_daily_fixed.csv',
    'NDVI daily/ndvi_daily_clean.csv',
    'Rainfall daily/rainfall_daily_clean.csv',
    'Rivers stations daily/river_stations_daily_fixed.csv',
    'snow Cover land daily/snow_cover_daily_fixed.csv',
    'soil type/soil_types_clean.csv',
    'topology + soil oc/topography_landcover_clean.csv',
    'temp daily/Daily_MaxTemp_of_Pakistan_2017_2025.xlsx'
]

with open('eda_results.txt', 'w', encoding='utf-8') as f:
    for p in paths:
        if os.path.exists(p):
            f.write(f'--- {p} ---\n')
            try:
                if p.endswith('.csv'):
                    df = pd.read_csv(p, nrows=5)
                else:
                    df = pd.read_excel(p, nrows=5)
                f.write(f'Columns: {list(df.columns)}\n')
                f.write(f'{df.head(2).to_dict(orient="records")}\n\n')
            except Exception as e:
                f.write(f'Error reading {p}: {e}\n\n')
        else:
            f.write(f'--- {p} NOT FOUND ---\n\n')
