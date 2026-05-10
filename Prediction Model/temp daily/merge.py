import pandas as pd
import glob
from openpyxl import load_workbook
from openpyxl.styles import Font, PatternFill, Alignment

# Load and merge all yearly files
files = sorted(glob.glob('/mnt/user-data/uploads/Daily_MaxTemp_of_Pakistan_20*.xlsx'))
dfs = []
for f in files:
    xls = pd.read_excel(f, sheet_name=None)
    main = [s for s in xls if 'MaxTemp' in s or 'Daily' in s]
    df = xls[main[0]] if main else list(xls.values())[0]
    dfs.append(df)

merged = pd.concat(dfs, ignore_index=True)
merged['Date'] = merged['Date'].dt.strftime('%Y-%m-%d')

# Save merged file
out = '/mnt/user-data/outputs/Daily_MaxTemp_of_Pakistan_2017_2025.xlsx'
merged.to_excel(out, index=False, sheet_name='Daily_MaxTemp_2017_2025')

# Apply header formatting
wb = load_workbook(out)
ws = wb.active
header_font = Font(name='Arial', bold=True, color='FFFFFF')
header_fill = PatternFill('solid', start_color='1F4E79')
header_align = Alignment(horizontal='center')
for cell in ws[1]:
    cell.font = header_font
    cell.fill = header_fill
    cell.alignment = header_align

# Set column widths
col_widths = {'A': 16, 'B': 28, 'C': 14, 'D': 12, 'E': 8}
for col, w in col_widths.items():
    ws.column_dimensions[col].width = w

wb.save(out)
print('Done:', merged.shape)