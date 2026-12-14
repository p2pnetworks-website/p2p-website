"""Sharp course covers from page 1 of a course's coursebook PDF (the 2027 edition book cover).
python3 tools/make_cover.py <coursebook.pdf> <slug>   (e.g. courses/<slug>/<slug>-coursebook.pdf)
Writes courses/<slug>/cover-640.webp and cover-1280.webp (the page picks the right one for the screen)
and cover.jpg (1280 wide, for link previews and old browsers).
Why: covers are mostly fine text, so they are rendered straight from the PDF at 1280px (2x for sharp
phone/laptop screens) and saved as WebP at high quality; JPEG at 640px looked blurry."""
import sys, subprocess, os
from PIL import Image

def make_cover(pdf, slug):
    d = f"courses/{slug}"; os.makedirs(d, exist_ok=True)
    tmp = f"/tmp/{slug}-cover-hi"
    subprocess.run(["pdftoppm", "-f", "1", "-l", "1", "-png", "-singlefile", "-scale-to-x", "2560", "-scale-to-y", "-1",
                    "-aa", "yes", "-aaVector", "yes", pdf, tmp], check=True)
    big = Image.open(tmp + ".png").convert("RGB")
    for w in (1280, 640):
        im = big.resize((w, round(big.height * w / big.width)), Image.LANCZOS)
        im.save(f"{d}/cover-{w}.webp", quality=92, method=6)
        if w == 1280: im.save(f"{d}/cover.jpg", quality=92, subsampling=0)
    return big.width, big.height

if __name__ == "__main__":
    print(make_cover(sys.argv[1], sys.argv[2]))
