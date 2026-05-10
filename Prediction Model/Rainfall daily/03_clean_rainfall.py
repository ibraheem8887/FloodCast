import pandas as pd
import numpy as np

df = pd.read_excel("Pakistan_Daily_Rainfall_Master_2017_2025.xlsx", sheet_name=0)

df.columns = ['date', 'year', 'month', 'day', 'province', 'district', 'rainfall_mm', 'lat', 'lon']

df['date'] = pd.to_datetime(df['date'])

province_map = {
    'Federally Administered Tribal Areas': 'FATA',
    'North-West Frontier': 'Khyber Pakhtunkhwa'
}
df['province'] = df['province'].replace(province_map)

# Log transform to address right-skewed distribution
df['rainfall_mm_log1p'] = np.log1p(df['rainfall_mm']).round(6)

# Rolling cumulative rainfall per district (key flood features)
df = df.sort_values(['district', 'date'])
df['rainfall_3day_rolling_mm'] = (
    df.groupby('district')['rainfall_mm']
    .transform(lambda x: x.rolling(3, min_periods=1).sum())
    .round(4)
)
df['rainfall_7day_rolling_mm'] = (
    df.groupby('district')['rainfall_mm']
    .transform(lambda x: x.rolling(7, min_periods=1).sum())
    .round(4)
)

df['date'] = df['date'].dt.date

df.to_csv("rainfall_daily_clean.csv", index=False)
print(f"Done. Shape: {df.shape} | Nulls: {df.isnull().sum().sum()}")
