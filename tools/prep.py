"""Prepare local PDF assets from the same data, font files and artwork as the website."""
import json, shutil, subprocess, os
from pathlib import Path
from fontTools.ttLib import TTFont
root=Path(__file__).resolve().parents[1]
dist=root/'dist'
compact=os.environ.get('MUDITA_COMPACT')=='1'
build=root/'build'
if compact:
    build=build/'compact'
    dist_output=build
else:
    dist_output=dist
build.mkdir(exist_ok=True, parents=True)
if __name__=='__main__':
    data=subprocess.check_output(['node','-e',(dist/'menu.js').read_text()+'\nconsole.log(JSON.stringify(menu));'])
    items=json.loads(data)
    (build/'items.json').write_bytes(data)
    for font in dist.glob('*.woff'):
        tt=TTFont(font, recalcTimestamp=False)
        tt.flavor=None
        tt.save(build/(font.stem+'.ttf'))
    for name,target in [('dawn','day'),('dusk','night'),('food','dishes')]:
        subprocess.run([shutil.which('magick') or 'convert',str(dist/(name+'.webp')),'-quality','70' if compact else '88',str(build/(target+'.jpg'))],check=True)
