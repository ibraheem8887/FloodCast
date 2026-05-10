import pandas as pd
import numpy as np
from datetime import datetime
from sklearn.ensemble import RandomForestRegressor

# 1. LOAD ALL DATA SOURCES
df_stations = pd.read_csv('river_stations_10years.csv')
df_dams_original = pd.read_csv('pakistans-rivers-flow-at-different-dams.csv')
df_rain = pd.read_csv('final rainfall data.csv')

# 2. DATA CLEANING & ALIGNMENT
# Convert dates to standard datetime objects
df_stations['Date'] = pd.to_datetime(df_stations['Date'])

# Create a master calendar from 2015 to 2025
full_dates = pd.date_range(start='2015-01-01', end='2025-12-31', freq='D')
df_master = pd.DataFrame({'Full_Date': full_dates})
df_master['Year'] = df_master['Full_Date'].dt.year
df_master['Month'] = df_master['Full_Date'].dt.month
df_master['DayOfYear'] = df_master['Full_Date'].dt.dayofyear

# 3. FILLING 2015-2024 USING ACTUAL STATION DATA
# Pivot station data so Rivers become columns (Indus Inflow, Jhelum Inflow, etc.)
df_daily_stations = df_stations.groupby(['Date', 'River'])[['Inflow (Cs)', 'Outflow (Cs)']].mean().unstack()
df_daily_stations.columns = [f"{col[1]}_{col[0]}" for col in df_daily_stations.columns]

# Merge this real-world data into our master calendar
df_master = pd.merge(df_master, df_daily_stations, left_on='Full_Date', right_index=True, how='left')

# 4. PREPARING FEATURES FOR MACHINE LEARNING (For 2024-2025)
# Load all Temperature files and get a national daily average
temp_list = []
for year in [2015, 2016, 2017, 2018, 2023, 2024, 2025]:
    t = pd.read_csv(f'Daily_MaxTemp_of_Pakistan_{year}.csv')
    t['Date'] = pd.to_datetime(t['Date'], errors='coerce')
    temp_list.append(t)
df_temp = pd.concat(temp_list).groupby('Date')['Temp_C'].mean().reset_index()

# Merge Temp and Rain into Master
df_master = pd.merge(df_master, df_temp, left_on='Full_Date', right_on='Date', how='left')
df_rain_avg = df_rain.groupby(['Year', 'Month'])['Rainfall_mm'].mean().reset_index()
df_master = pd.merge(df_master, df_rain_avg, on=['Year', 'Month'], how='left')

# 5. SYNTHETIC GENERATION (Random Forest Regression)
# We train the AI to understand: Temp + Rain + Season = River Flow
targets = ['Indus River_Inflow (Cs)', 'Jhelum River_Inflow (Cs)', 'Kabul River_Inflow (Cs)']

for target in targets:
    # Train only on rows where we have real data
    train_data = df_master[df_master[target].notnull()].dropna(subset=['Temp_C', 'Rainfall_mm'])
    
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(train_data[['Temp_C', 'Rainfall_mm', 'DayOfYear']], train_data[target])
    
    # Predict values for the empty future (late 2024 - 2025)
    missing_mask = df_master[target].isnull()
    df_master.loc[missing_mask, target] = model.predict(df_master.loc[missing_mask, ['Temp_C', 'Rainfall_mm', 'DayOfYear']])

# 6. WATER LEVEL SIMULATION
# For Water Levels, we use a "Seasonal Profile" (Average level per day of year)
# This mimics the standard Reservoir Operation Rules
for wl_col in ['Indus-Tarbela-Water-Level', 'Jehlum-Mangla-Water-Level']:
    profile = df_master.groupby('DayOfYear')[wl_col].mean().interpolate()
    df_master[wl_col] = df_master[wl_col].fillna(df_master['DayOfYear'].map(profile))

# 7. EXPORT FINAL MASTER DATASET
df_master.to_csv('pakistan_rivers_dams_2015_2025_synthetic.csv', index=False)
print("Synthetic Master Dataset successfully generated!")