import pandas as pd

df = pd.read_csv("Pakistan_Topography_Soil_Landcover_By_District.csv")

province_map = {
    'Federally Administered Tribal Areas': 'FATA',
    'North-West Frontier': 'Khyber Pakhtunkhwa'
}
df['Province'] = df['Province'].replace(province_map)

# Drop redundant duplicate column and uninformative Country column
df = df.drop(columns=['District.1', 'Country'])

# Rename all columns clearly
# Note: district_area column label said 'm2' but actual values are in decimal degrees squared
df.columns = [
    'province', 'district',
    'landcover_max', 'landcover_mean', 'landcover_min',
    'lat', 'lon',
    'district_area_deg2',       # corrected from misleading 'm2' label
    'district_perimeter_deg',
    'soil_oc_max', 'soil_oc_mean', 'soil_oc_min',
    'elevation_max_m', 'elevation_mean_m', 'elevation_min_m',
    'slope_max_deg', 'slope_mean_deg', 'slope_min_deg'
]

# Flag coastal/delta districts with below-sea-level areas (19 districts in Sindh/Balochistan)
df['has_below_sea_level_area'] = (df['elevation_min_m'] < 0).astype(int)

# Clipped version for features that cannot handle negative elevation
df['elevation_min_m_clipped'] = df['elevation_min_m'].clip(lower=0)

df.to_csv("topography_landcover_clean.csv", index=False)
print(f"Done. Shape: {df.shape} | Nulls: {df.isnull().sum().sum()}")
print(f"Below-sea-level districts: {df['has_below_sea_level_area'].sum()}")
