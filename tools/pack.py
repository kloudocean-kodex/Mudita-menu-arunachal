"""Make the five-file guest download and direct-download copies."""
import subprocess, sys, os
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parents[1]
dist=root/'dist'
build=root/'build'
save=dist/'save'
save.mkdir(exist_ok=True)
paths=[dist/'Hotel-Mudita-Day.pdf',dist/'Hotel-Mudita-Night.pdf',dist/'Hotel-Mudita-QR.png',
       build/'Hotel-Mudita-Table-Card.pdf',build/'Hotel-Mudita-Offline.html']
# Keep printed files at full quality. The mobile bundle uses lighter JPEG streams
# for the illustrations, leaving PDF text, vector QR and image dimensions intact.
compact=build/'compact'
for script,args in [('prep',[]),('card',[]),('editions',['Day']),('editions',['Night'])]:
    subprocess.run([sys.executable,str(root/'tools'/(script+'.py')),*args],env=dict(os.environ,MUDITA_COMPACT='1'),check=True)
def packed(file):
    return compact/file.name if file.suffix=='.pdf' else file
for file in paths:
    if file.suffix=='.pdf':
        def text(f):
            return subprocess.check_output(['pdftotext','-layout',str(f),'-'])
        assert text(file)==text(packed(file))
archive=save/'Hotel-Mudita-Menu-Pack.zip'
with ZipFile(archive,'w',ZIP_DEFLATED,compresslevel=9) as z:
    for file in paths:
        z.write(packed(file),file.name)
        if file.suffix!='.html':
            (save/file.name).write_bytes(file.read_bytes())
with ZipFile(archive) as z:
    assert z.testzip() is None and len(z.namelist())==len(paths)
    for file in paths:
        assert z.read(file.name)==packed(file).read_bytes()
    print('Verified',z.namelist())
