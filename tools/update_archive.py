#!/usr/bin/env python3
"""Rebuild archive.json from PDFs using the documented naming convention."""
import json
import re
from pathlib import Path
root = Path(__file__).resolve().parent.parent
pattern = re.compile(r'^(20\d{2})_(skolsko|zupanijsko|drzavno)_(5|6|7|8|ss)(?:_(prvi|ponovljeno))?\.pdf$', re.I)
entries = []
invalid = []
for file in sorted((root / 'pdf').rglob('*.pdf')):
    match = pattern.fullmatch(file.name)
    if not match:
        invalid.append(str(file.relative_to(root)))
        continue
    year, level, grade, variant = match.groups()
    year = int(year)
    if year < 2019 or year > 2026 or (variant and (year != 2026 or level != 'skolsko')) or (year == 2026 and level == 'skolsko' and grade != 'ss' and not variant) or (year == 2026 and level == 'skolsko' and grade == 'ss' and variant == 'ponovljeno'):
        invalid.append(str(file.relative_to(root)))
        continue
    entries.append({'id':f'{year}-{level}-{grade}-{variant or "standard"}', 'year':year, 'level':level, 'grade':grade.lower(), 'edition':variant or 'standard', 'category':'Osnove informatike', 'pdf':file.relative_to(root).as_posix(), 'available':True, 'sourceUrl':''})
if invalid:
    print('Neispravno imenovane datoteke (nisu dodane):')
    for name in invalid: print(' -', name)
(root/'data'/'archive.json').write_text(json.dumps(entries,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Upisano {len(entries)} PDF dokumenata u data/archive.json')
