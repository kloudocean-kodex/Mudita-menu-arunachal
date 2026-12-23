"""Read the actual exported images via ZXing-C, independent of the generator."""
from pathlib import Path
import ctypes as ct, fitz
lib=ct.CDLL('libZXing.so.3')
P=ct.c_void_p
I=ct.c_int
def fn(name,result,*args):
    f=getattr(lib,'ZXing_'+name)
    f.argtypes=args
    f.restype=result
    return f
def decode(p):
    data=p.samples
    view=fn('ImageView_new',P,ct.c_char_p,I,I,I,I,I)(data,p.width,p.height,0x01000000,p.stride,1)
    opts=fn('ReaderOptions_new',P)()
    codes=fn('ReadBarcodes',P,P,P)(view,opts)
    assert fn('Barcodes_size',I,P)(codes)==1
    first=fn('Barcodes_at',P,P,I)(codes,0)
    value=fn('Barcode_text',ct.c_char_p,P)(first).decode('utf-8')
    print(p.width,p.height,value)
    assert value=='https://hotel-mudita.pages.dev/'
    for key,obj in [('Barcodes',codes),('ReaderOptions',opts),('ImageView',view)]:
        fn(key+'_delete',None,P)(obj)
root=Path(__file__).resolve().parents[1]
p=fitz.Pixmap(fitz.csGRAY,fitz.Pixmap(str(root/'dist/Hotel-Mudita-QR.png')))
decode(p)
p=fitz.Pixmap(p,156,156)
decode(p)
with fitz.open(root/'build/Hotel-Mudita-Table-Card.pdf') as doc:
    for dpi in (72,180):
        decode(doc[0].get_pixmap(colorspace=fitz.csGRAY,dpi=dpi))
