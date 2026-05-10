import pandas as pd

df = pd.read_excel("Pakistan_Flood_Daily_2017_2025.xlsx", sheet_name=0)

df.columns = ['province', 'district', 'date', 'year', 'flood_area_km2', 'flood_occurred']

df['date'] = pd.to_datetime(df['date'])
df['month'] = df['date'].dt.month
df['is_monsoon_season'] = df['month'].isin([6, 7, 8, 9]).astype(int)

# Class imbalance weight
n_pos = df['flood_occurred'].sum()
n_neg = len(df) - n_pos
df['sample_weight'] = df['flood_occurred'].map({1: 1.0, 0: round(n_pos / n_neg, 4)})

# Standardize province names
province_map = {
    'Federally Administered Tribal Areas': 'FATA',
    'North-West Frontier': 'Khyber Pakhtunkhwa'
}
df['province'] = df['province'].replace(province_map)

df['date'] = df['date'].dt.date

df.to_csv("flood_daily_clean.csv", index=False)
print(f"Done. Shape: {df.shape} | Nulls: {df.isnull().sum().sum()}")
print(f"Class balance — Flood: {n_pos} ({100*n_pos/len(df):.1f}%) | No-Flood: {n_neg} ({100*n_neg/len(df):.1f}%)")
