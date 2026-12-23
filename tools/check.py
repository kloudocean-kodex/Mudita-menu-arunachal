"""Compare every dish, serving and price in both exports with the source menu."""
import json,subprocess
from prep import build,dist
items=json.loads(subprocess.check_output(['node','-e',(dist/'menu.js').read_text()+'\nconsole.log(JSON.stringify(menu));']))
rows=[r for cat in items for group in cat['groups'] for r in group[3]]
assert len(rows)==len(set(x[0] for x in rows))==85
assert all(r[2] in ('v','n','?') and (r[1] is None or isinstance(r[1],int) and r[1]>0) for r in rows)
for edition in ['Day','Night']:
    f=dist/('Hotel-Mudita-'+edition+'.pdf')
    doc=subprocess.check_output(['pdftotext','-layout',str(f),'-']).decode()
    assert len(doc.rstrip().split('\f'))==4
    assert doc.count('₹')==sum(r[1] is not None for r in rows)
    lines=[' '.join(x.split()) for x in doc.splitlines()]
    for name,price,t,unit,source,*a in rows:
        loc=name+(' '+unit if unit and t!='?' else '')+' '+('₹'+str(price) if price else 'Ask staff')
        assert any(loc in line for line in lines),(edition,loc)
    print(edition,len(rows),'items,',doc.count('₹'),'priced,',len(rows)-doc.count('₹'),'to confirm')
