# Project previews for the Projects page: first three slides of each deck as WebP images,
# and an excerpt of each model's Dashboard tab (cached values, formatted as Excel shows them).
# Run from the repo root after a deck or model in public/projects changes:  python -I scripts/previews.py
import datetime, json, re, pymupdf, openpyxl
from PIL import Image

PROJECTS = {
    'ctpv': ('canadian-tire-pet-valu-pitch-book.pdf', 'canadian-tire-pet-valu-model.xlsx', ['B4:C12', 'H4:I12']),
    'docs': ('doximity-sell-pitch.pdf', 'doximity-model.xlsx', ['B15:F24']),
}

def fmt(v, f):
    if v is None: return ''
    if isinstance(v, datetime.datetime): return v.strftime('%d %b %Y')
    if not isinstance(v, (int, float)): return str(v)
    sec = f.split(';')[0]
    dec = len(m.group(1)) if (m := re.search(r'0\.(0+)', sec)) else 0
    if '%' in sec: return f'{v * 100:,.{dec}f}%' if v >= 0 else f'({-v * 100:,.{dec}f}%)'
    s = f'{abs(v):,.{dec}f}'
    if '"x"' in sec: s += 'x'
    if '$' in sec: s = '$' + s
    return s if v >= 0 else f'({s})'

out = {}
for pid, (pdf, xlsx, rng) in PROJECTS.items():
    doc = pymupdf.open(f'public/projects/{pdf}')
    for i in range(3):
        pix = doc[i].get_pixmap(matrix=pymupdf.Matrix(1.2 if i == 0 else 0.8, 1.2 if i == 0 else 0.8))
        Image.frombytes('RGB', (pix.width, pix.height), pix.samples).save(f'public/projects/previews/{pid}-{i + 1}.webp', quality=82)
    wb = openpyxl.load_workbook(f'public/projects/{xlsx}', data_only=True)
    ws = wb['Dashboard']
    blocks = [ws[r] for r in rng]  # side-by-side column blocks over the same rows
    cols = [c.column_letter for b in blocks for c in b[0]]
    nums = [r[0].row for r in blocks[0]]
    rows = [[fmt(c.value, c.number_format) for b in blocks for c in b[i]] for i in range(len(nums))]
    out[pid] = {'pages': len(doc), 'sheets': wb.sheetnames, 'cols': cols, 'nums': nums, 'rows': rows}

with open('src/ui/projectPreviews.json', 'w', encoding='utf-8') as fh:
    json.dump(out, fh, ensure_ascii=False, indent=1)
print(json.dumps(out, ensure_ascii=False)[:3000])
