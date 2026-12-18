"""Crop every `Drawing …` image in content/projects/<id>/ to its drawn area and write
content/projects/_drawings/<id>_<n>.jpg + content/drawings.json (used by /projects).

Run:  python scripts/crop-drawings.py      (needs Pillow)
Drawings on a textured / grey paper background can't be auto-cropped; give them a manual
box (left, top, right, bottom in source pixels) in MANUAL below.
"""
import glob, json, os, re
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..")
SRC = os.path.join(ROOT, "content", "projects")
OUT = os.path.join(SRC, "_drawings")
MAX_W = 1800
MANUAL = {
    "p-001/Drawing 1. First Floor Plan.jpg": (1036, 799, 3924, 2728),
    "p-002/Drawing 1. First Floor Plan.jpg": (617, 672, 4234, 3153),
}

os.makedirs(OUT, exist_ok=True)
for old in glob.glob(os.path.join(OUT, "*.jpg")):
    os.remove(old)

def natural(s):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", s)]

entries = []
for path in sorted(glob.glob(os.path.join(SRC, "p-*", "Drawing*.jpg")), key=natural):
    pid = os.path.basename(os.path.dirname(path))
    name = os.path.basename(path)
    im = Image.open(path).convert("RGB")
    box = MANUAL.get(f"{pid}/{name}")
    if not box:
        bb = im.convert("L").point(lambda v: 255 if v < 235 else 0).getbbox()
        m = int(0.03 * max(im.size))
        box = (max(0, bb[0] - m), max(0, bb[1] - m), min(im.width, bb[2] + m), min(im.height, bb[3] + m))
    c = im.crop(box)
    if c.width > MAX_W:
        c = c.resize((MAX_W, round(c.height * MAX_W / c.width)), Image.LANCZOS)
    n = sum(1 for e in entries if e["project"] == pid) + 1
    out = f"{pid}_{n}.jpg"
    c.save(os.path.join(OUT, out), quality=85, optimize=True)
    m = re.match(r"Drawing\s*(\d+)\.?\s*(.*?)\.?\s*\.jpg$", name, re.I)
    file_no = int(m.group(1)) if m else n
    file_title = (m.group(2).strip(" .") if m else "")
    entries.append({"project": pid, "no": n, "fileNo": file_no, "fileTitle": file_title,
                    "src": f"_drawings/{out}", "w": c.width, "h": c.height, "source": name})

with open(os.path.join(ROOT, "content", "drawings.json"), "w", encoding="utf-8") as f:
    json.dump(entries, f, ensure_ascii=False, indent=2)
print(len(entries), "drawings;", round(sum(os.path.getsize(os.path.join(OUT, e["src"].split("/")[1])) for e in entries) / 1e6, 1), "MB")
