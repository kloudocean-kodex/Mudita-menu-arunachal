"""Generate the menu QR as an opaque PNG and reusable vector paths."""
import struct, zlib
from pathlib import Path
from reportlab.graphics.barcode import qrencoder
from reportlab.lib.colors import HexColor

public_url = "https://hotel-mudita.pages.dev/"
qr = qrencoder.QRCode(None, qrencoder.QRErrorCorrectLevel.Q)
qr.addData(public_url)
qr.make()
margin = 5
n = len(qr.modules) + 2 * margin
def filled(i, j):
    return (margin <= i < n-margin and margin <= j < n-margin
            and qr.modules[j-margin][i-margin])

def vector(c, left, bottom, side):
    c.saveState()
    c.setFillColor(HexColor('#ffffff'))
    c.rect(left,bottom,side,side,fill=1,stroke=0)
    c.setFillColor(HexColor('#10293b'))
    p = c.beginPath()
    u = side / n
    for j in range(n):
        for i in range(n):
            if filled(i,j):
                p.rect(left+i*u,bottom+(n-1-j)*u,u,u)
    c.drawPath(p,stroke=0,fill=1)
    c.restoreState()
    c.linkURL(public_url,(left,bottom,left+side,bottom+side),relative=1)

def png(path, scale=32):
    def chunk(key, data):
        return struct.pack('>I',len(data)) + key + data + struct.pack('>I',zlib.crc32(key+data))
    pixels = bytearray()
    for j in range(n):
        row = b''.join((b'\x10\x29\x3b' if filled(i,j) else b'\xff'*3)*scale for i in range(n))
        pixels.extend((b'\0'+row)*scale)
    header = struct.pack('>2I5B',n*scale,n*scale,8,2,0,0,0)
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',header)+chunk(b'IDAT',zlib.compress(pixels,9))+chunk(b'IEND',b''))

if __name__ == '__main__':
    png(Path(__file__).resolve().parents[1]/'dist'/'Hotel-Mudita-QR.png')
