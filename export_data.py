"""Export the v2 workbook to JSON; Python 3 standard library only."""
import sys,json,re,zipfile,xml.etree.ElementTree as E,posixpath
from pathlib import Path
NS={'s':'http://schemas.openxmlformats.org/spreadsheetml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
SHEETS=['PERIODS','TRUCK_RULES','POLICY_CATALOG','SPATIAL','LOCAL_POLICIES','DOCUMENTS','QA_NOTES']
def export(src):
 with zipfile.ZipFile(src) as z:
  wb=E.fromstring(z.read('xl/workbook.xml'));rels=E.fromstring(z.read('xl/_rels/workbook.xml.rels'));relmap={r.get('Id'):r.get('Target') for r in rels}; shared=[]
  if 'xl/sharedStrings.xml' in z.namelist():
   shared=[''.join(t.text or '' for t in si.findall('.//s:t',NS)) for si in E.fromstring(z.read('xl/sharedStrings.xml')).findall('s:si',NS)]
  def val(c):
   t=c.get('t'); v=c.find('s:v',NS); text=v.text if v is not None else None
   if t=='inlineStr':return ''.join(x.text or '' for x in c.findall('.//s:t',NS))
   if text is None:return None
   if t=='s':return shared[int(text)]
   if t=='b':return text=='1'
   if t in ('str','e','d'):return text
   try:return int(text)
   except ValueError:
    try:return float(text)
    except ValueError:return text
  def idx(s):
   n=0
   for c in re.match('[A-Z]+',s).group():n=n*26+ord(c)-64
   return n-1
  data={}
  for sh in wb.findall('s:sheets/s:sheet',NS):
   name=sh.get('name')
   if name not in SHEETS:continue
   target=relmap[sh.get('{'+NS['r']+'}id')]; path=target.lstrip('/') if target.startswith('/') else posixpath.normpath('xl/'+target)
   xml=E.fromstring(z.read(path));rows=[]
   for row in xml.findall('s:sheetData/s:row',NS):
    cells={idx(c.get('r')):val(c) for c in row.findall('s:c',NS)}
    if cells and any(v is not None and v!='' for v in cells.values()):rows.append(cells)
   head=rows.pop(0);data[name]=[{v:r.get(k) for k,v in head.items() if v} for r in rows]
   # Normalize optional text cells while retaining null numerical limits.
   for r in data[name]:
    for k,v in r.items():
     if v is None and k not in ('min_kg','max_kg','payload_lt_kg'):r[k]=''
  if set(data)!=set(SHEETS):raise ValueError('Thiếu sheet v2: '+str(set(SHEETS)-set(data)))
  ids={r['period_id'] for r in data['PERIODS']}
  if any(r['period_id'] not in ids for r in data['TRUCK_RULES']):raise ValueError('TRUCK_RULES: period_id không hợp lệ')
  return data
if __name__=='__main__':
 if len(sys.argv)!=3:sys.exit('Usage: python3 export_data.py input.xlsx policy-data.json')
 data=export(sys.argv[1]);Path(sys.argv[2]).write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8');print({k:len(v) for k,v in data.items()})
