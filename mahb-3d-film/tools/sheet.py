# Contact sheet of review stills: python3 tools/sheet.py <dir> <out.jpg> [cols] [width]
import sys, glob
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 2
tw = int(sys.argv[4]) if len(sys.argv) > 4 else 960
fs = sorted(glob.glob(d + '/t*.jpg'))
th = tw * 9 // 16
rows = (len(fs) + cols - 1) // cols
sheet = Image.new('RGB', (cols * tw, rows * th), 'black')
for i, f in enumerate(fs):
    im = Image.open(f).resize((tw, th), Image.LANCZOS)
    ImageDraw.Draw(im).text((8, 6), f.split('/')[-1], fill=(255, 255, 0))
    sheet.paste(im, ((i % cols) * tw, (i // cols) * th))
sheet.save(out, quality=88)
