"""Generate a branded QR code PNG for the DAQEEQA site.
Usage: python3 tools/make_qr.py https://USERNAME.github.io/daqeeqa/ [out.png]
Requires: reportlab, pillow
"""
import sys
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel
from PIL import Image, ImageDraw

url = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else "assets/qr.png"
for v in range(1, 41):
    try:
        qr = QRCode(v, QRErrorCorrectLevel.H); qr.addData(url); qr.make(); break
    except Exception:
        continue
n = qr.getModuleCount(); box, border = 20, 4
size = (n + border * 2) * box
img = Image.new("RGB", (size, size + 90), "white")
d = ImageDraw.Draw(img)
for r in range(n):
    for c in range(n):
        if qr.isDark(r, c):
            x, y = (c + border) * box, (r + border) * box
            d.rectangle([x, y, x + box - 1, y + box - 1], fill="#0B1B3A")
d.rectangle([0, size, size, size + 90], fill="#0B1B3A")
d.rectangle([0, size, size, size + 6], fill="#C9A24B")
try:
    from PIL import ImageFont
    f = ImageFont.truetype("DejaVuSans-Bold.ttf", 40)
except Exception:
    f = None
d.text((size / 2, size + 48), "DAQEEQA", fill="#E6C877", anchor="mm", font=f)
img.save(out)
print("saved", out, "->", url)
