import pandas as pd

df = pd.read_excel("Pakistan_District_NDVI_2017_2025.xlsx", sheet_name=0)

df.columns = ['date', 'year', 'month', 'province', 'district', 'ndvi_value']

df['date'] = pd.to_datetime(df['date'])

province_map = {
    'Federally Administered Tribal Areas': 'FATA',
    'North-West Frontier': 'Khyber Pakhtunkhwa'
}
df['province'] = df['province'].replace(province_map)

# NDVI is monthly — forward-fill to daily per district so it can join to daily flood data
date_range = pd.date_range('2017-01-01', '2025-12-31', freq='D')
districts = df['district'].unique()

daily_records = []
for district in districts:
    dist_df = df[df['district'] == district].sort_values('date')
    province = dist_df['province'].iloc[0]

    daily = pd.DataFrame({'date': date_range})
    daily['district'] = district
    daily['province'] = province

    daily = daily.merge(dist_df[['date', 'ndvi_value']], on='date', how='left')
    daily['ndvi_value'] = daily['ndvi_value'].ffill().bfill()
    daily['month'] = daily['date'].dt.month
    daily['year'] = daily['date'].dt.year
    daily_records.append(daily)

df_daily = pd.concat(daily_records, ignore_index=True)
df_daily['date'] = df_daily['date'].dt.date
df_daily['ndvi_value'] = df_daily['ndvi_value'].round(6)
df_daily = df_daily[['date', 'year', 'month', 'province', 'district', 'ndvi_value']]

df_daily.to_csv("ndvi_daily_clean.csv", index=False)
print(f"Done. Shape: {df_daily.shape} | Nulls: {df_daily.isnull().sum().sum()}")
print(f"Expanded from {len(df):,} monthly rows to {len(df_daily):,} daily rows")
