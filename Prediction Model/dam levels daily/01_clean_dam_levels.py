import pandas as pd

df = pd.read_excel("dam_level_daily.xlsx", sheet_name=0)

df.columns = [
    'date', 'tarbela_water_level_ft', 'tarbela_inflow_cusecs',
    'tarbela_outflow_cusecs', 'nowshera_kabul_inflow_cusecs',
    'mangla_water_level_ft', 'mangla_inflow_cusecs', 'mangla_outflow_cusecs',
    'marala_chenab_inflow_cusecs', 'total_inflows_current_year_cusecs',
    'total_inflows_last_year_cusecs'
]

df['date'] = pd.to_datetime(df['date']).dt.date

df.to_csv("dam_level_daily_clean.csv", index=False)
print(f"Done. Shape: {df.shape} | Nulls: {df.isnull().sum().sum()}")
