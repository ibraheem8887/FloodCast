import pandas as pd

df = pd.read_csv("Pakistan_District_Soil_Types.csv")

province_map = {
    'Federally Administered Tribal Areas': 'FATA',
    'North-West Frontier': 'Khyber Pakhtunkhwa'
}
df['Province'] = df['Province'].replace(province_map)

# Preserve raw value before rounding
df['soil_texture_id_raw'] = df['Soil_Texture_ID']

# Fix floating point noise — IDs are integers (4-12) stored as floats
df['soil_texture_id'] = df['Soil_Texture_ID'].round().astype(int)

# Flag districts where raw value was genuinely fractional (avg of two classes)
df['is_mixed_soil_type'] = (
    (df['soil_texture_id_raw'] - df['soil_texture_id_raw'].round()).abs() > 0.05
).astype(int)

# USDA soil texture class names
usda_map = {
    1: 'Clay',
    2: 'Silty Clay',
    3: 'Sandy Clay',
    4: 'Clay Loam',
    5: 'Silty Clay Loam',
    6: 'Sandy Clay Loam',
    7: 'Loam',
    8: 'Silty Loam',
    9: 'Sandy Loam',
    10: 'Silt',
    11: 'Loamy Sand',
    12: 'Sand'
}
df['soil_texture_name'] = df['soil_texture_id'].map(usda_map)

df = df.drop(columns=['Soil_Texture_ID'])
df.columns = ['province', 'district', 'soil_texture_id_raw',
              'soil_texture_id', 'is_mixed_soil_type', 'soil_texture_name']

df.to_csv("soil_types_clean.csv", index=False)
print(f"Done. Shape: {df.shape} | Nulls: {df.isnull().sum().sum()}")
print(f"Mixed soil districts: {df['is_mixed_soil_type'].sum()}")
print(f"Texture distribution:\n{df['soil_texture_name'].value_counts().to_string()}")
