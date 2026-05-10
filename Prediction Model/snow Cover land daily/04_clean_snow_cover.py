import pandas as pd

df = pd.read_excel("Pakistan_Daily_Snow_Cover_2017_2025.xlsx", sheet_name=0)

df.columns = ['date', 'year', 'month', 'province', 'district', 'snow_cover_pct']

df['date'] = pd.to_datetime(df['date'])

province_map = {
    'Federally Administered Tribal Areas': 'FATA',
    'North-West Frontier': 'Khyber Pakhtunkhwa'
}
df['province'] = df['province'].replace(province_map)

# Column is already 0-100 percentage scale (not 0-1 fraction)
# Clip to valid range and fix floating point ceiling
df['snow_cover_pct'] = df['snow_cover_pct'].clip(0, 100).round(6)

# Treat satellite interpolation artifacts below 0.01% as true zero
df['snow_cover_pct'] = df['snow_cover_pct'].apply(lambda x: 0.0 if x < 0.01 else x)

# Binary presence flag
df['snow_present'] = (df['snow_cover_pct'] > 0).astype(int)

df['date'] = df['date'].dt.date

df.to_csv("snow_cover_daily_clean.csv", index=False)
print(f"Done. Shape: {df.shape} | Nulls: {df.isnull().sum().sum()}")
print(f"True zero snow days: {(df['snow_cover_pct'] == 0).sum()}")
