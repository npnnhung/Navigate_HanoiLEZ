"""Export the existing v1 workbook to JSON (Python 3, no dependencies).
Dates in this model must be stored as ISO text YYYY-MM-DD. IDs must be text.
"""
import sys, json, zipfile, re, posixpath
from pathlib import Path
from xml.etree import ElementTree as ET
NS={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
TABLES='DOCUMENTS FEATURES SCOPES SCOPE_MEMBERS SELECTORS CONDITIONS VEHICLE_FIELDS SCHEDULES TIME_WINDOWS RULES EXCEPTIONS RULE_LINKS LAYERS LAYER_FEATURES CODES'.split()
def read_xlsx(path):
    with zipfile.ZipFile(path) as z:
        ss=[]
        if 'xl/sharedStrings.xml' in z.namelist():
            ss=[''.join(t.text or '' for t in x.findall('.//m:t',NS)) for x in ET.fromstring(z.read('xl/sharedStrings.xml'))]
        rels={x.attrib['Id']:x.attrib['Target'] for x in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
        data={}
        for s in ET.fromstring(z.read('xl/workbook.xml')).find('m:sheets',NS):
            name=s.attrib['name']
            if name not in TABLES: continue
            target=rels[s.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']]
            target=target.lstrip('/') if target.startswith('/') else posixpath.normpath(posixpath.join('xl',target))
            rows=[]
            for row in ET.fromstring(z.read(target)).find('m:sheetData',NS):
                vals={}
                for c in row:
                    v=c.find('m:v',NS); kind=c.attrib.get('t'); val=v.text or '' if v is not None else ''
                    if kind=='s': val=ss[int(val)]
                    elif kind=='inlineStr': val=''.join(t.text or '' for t in c.findall('.//m:t',NS))
                    vals[re.match('[A-Z]+',c.attrib['r'])[0]]=val
                rows.append(vals)
            data[name]=[{v:r.get(k,'') for k,v in rows[0].items() if v} for r in rows[1:] if any(r.values())]
        missing=set(TABLES)-set(data)
        if missing: raise ValueError('Missing sheets: '+str(missing))
        for r in data['RULES']:
            for k in ['valid_from','valid_to_excl']:
                if r[k] and not re.fullmatch(r'\d{4}-\d{2}-\d{2}',r[k]): raise ValueError(f'{r["rule_id"]}: {k} must be ISO date text')
        return data
if __name__=='__main__':
    if len(sys.argv)<2: raise SystemExit('Usage: python3 export_data.py workbook.xlsx [policy-data.json]')
    d=read_xlsx(sys.argv[1]); out=Path(sys.argv[2] if len(sys.argv)>2 else 'policy-data.json')
    out.write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8'); print(f'{out}: {len(d["RULES"])} rules, {len(d["FEATURES"])} features')
