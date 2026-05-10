import pandas as pd

df = pd.read_excel("river_stations_years.xlsx", sheet_name=0)

df.columns = ['date', 'station', 'river', 'inflow_cusecs', 'outflow_cusecs',
              'status', 'trend', 'height_m', 'latitude', 'longitude']

df['date'] = pd.to_datetime(df['date']).dt.date

# Encode flood status as ordered integer for ML
status_map = {'Normal': 0, 'Low_Flood': 1, 'Medium': 2, 'High': 3}
df['status_code'] = df['status'].map(status_map)

# Encode trend direction as numeric
trend_map = {'Falling': -1, 'Steady': 0, 'Rising': 1}
df['trend_code'] = df['trend'].map(trend_map)

# Flow ratio: outflow/inflow — high ratio means dam is releasing pressure upstream
df['flow_ratio'] = (df['outflow_cusecs'] / df['inflow_cusecs']).round(4)

df.to_csv("river_stations_clean.csv", index=False)
print(f"Done. Shape: {df.shape} | Nulls: {df.isnull().sum().sum()}")
print(f"Status distribution:\n{df['status'].value_counts().to_string()}")
