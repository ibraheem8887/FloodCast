import pandas as pd
import numpy as np

def process_flood_data(file_path, year, output_name):
    """
    Transforms uneven satellite flood data into a continuous daily timeline.
    """
    # 1. Load the data
    print(f"Processing {year}...")
    df = pd.read_csv(file_path)
    df['Date'] = pd.to_datetime(df['Date'])
    
    # 2. Identify unique districts and provinces
    # This ensures every district gets its own timeline
    districts = df[['Province', 'District']].drop_duplicates()
    
    # 3. Create a "Master Calendar" for the Monsoon Season (June - Sept)
    # This is the standard window for Pakistan floods
    monsoon_dates = pd.date_range(start=f'{year}-06-01', end=f'{year}-09-30')
    
    # 4. Create an empty template for every District + Every Date
    template_list = []
    for _, row in districts.iterrows():
        for date in monsoon_dates:
            template_list.append({
                'Province': row['Province'],
                'District': row['District'],
                'Date': date,
                'Year': year
            })
    df_template = pd.DataFrame(template_list)
    
    # 5. Merge the original satellite data into the template
    # This leaves "NaN" (Empty) values on the dates where the satellite didn't pass
    df_daily = pd.merge(df_template, 
                        df[['Province', 'District', 'Date', 'Flood_Area_km2']], 
                        on=['Province', 'District', 'Date'], 
                        how='left')
    
    # 6. FILL THE GAPS (Linear Interpolation)
    # It draws a straight line between two satellite passes to estimate the days in between
    df_daily = df_daily.sort_values(by=['Province', 'District', 'Date'])
    df_daily['Flood_Area_km2'] = df_daily.groupby(['Province', 'District'], group_keys=False)['Flood_Area_km2'].apply(
        lambda x: x.interpolate(method='linear', limit_direction='both')
    )
    
    # 7. Re-calculate the Flood Occurred (Binary) column
    # Threshold: if more than 0.5 km2 is flooded, we mark it as 1
    df_daily['Flood_Occurred'] = (df_daily['Flood_Area_km2'] > 0.5).astype(int)
    
    # 8. Clean up and Save
    df_daily['Date'] = df_daily['Date'].dt.strftime('%Y-%m-%d')
    df_daily.to_csv(output_name, index=False)
    print(f"Successfully saved: {output_name}")

)