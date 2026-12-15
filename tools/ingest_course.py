"""Add a course from its resource-suite files.
python3 tools/ingest_course.py <uploads dir> <file prefix> <slug> "<Title>" <Theological|Principle>
Copies the PDFs into dl/<slug>/ (password protected), the cover into courses/<slug>/, and adds the course to courses/courses.json
(purpose, objectives, sessions and subtitle are read from the Synopsis, Student Guide and Resource Suite)."""
import sys, os, re, json, glob, shutil, subprocess
from PIL import Image
up, prefix, slug, title, group = sys.argv[1:6]
files = glob.glob(os.path.join(up, f"*{prefix}*"))
def find(*keys, ext=".pdf"):
    for f in files:
        n = os.path.basename(f).lower().replace(" ", "_")
        if f.endswith(ext) and any(k in n for k in keys): return f
    raise SystemExit(f"missing {keys}")
src = {"synopsis": find("synopsis"), "student-guide": find("student_guide"), "coursebook": find("2027"),
       "discussion-guides": find("peer_discussion"), "assignments": find("assignments"), "suite": find("resource_suite")}
txt = lambda f, a="": subprocess.run(["pdftotext"] + (a.split() if a else []) + [f, "-"], capture_output=True, text=True).stdout
d = f"dl/{slug}"; os.makedirs(d, exist_ok=True)  # PDFs live under /dl/ (password protected)
for k in ["synopsis", "student-guide", "coursebook", "discussion-guides", "assignments"]:
    shutil.copy(src[k], f"{d}/{slug}-{k}.pdf")
os.makedirs(f"courses/{slug}", exist_ok=True)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_cover import make_cover
make_cover(src["coursebook"], slug)
from instructor_files import copy as copy_instructor
copy_instructor(up, prefix, slug)  # teaching guide, slides, exam, answer key, resource suite -> dl/<slug>/  # cover = the coursebook's front page; see tools/make_cover.py
syn = txt(src["synopsis"])
def section(a, b):
    m = re.search(re.escape(a) + r"\s*(.*?)\s*" + re.escape(b), syn, re.S); return m.group(1) if m else ""
lines = [l.rstrip() for l in section("Purpose of the Course", "Course Objectives").splitlines() if l.strip()]
mx = max(len(l) for l in lines); paras, cur = [], []
for l in lines:
    cur.append(l.strip())
    if l.endswith(".") and len(l) < mx * 0.8: paras.append(" ".join(cur)); cur = []
if cur: paras.append(" ".join(cur))
if len(paras) == 1 and len(paras[0]) > 450:  # split one long block at the sentence nearest the middle
    sents = re.split(r"(?<=\.)\s", paras[0]); half = len(paras[0]) / 2; acc = 0
    for i, x in enumerate(sents):
        acc += len(x) + 1
        if acc >= half: paras = [" ".join(sents[:i + 1]), " ".join(sents[i + 1:])]; break
obj = section("By the end of this course, participants should be able to:", "Teaching Outcomes")
goals = [re.sub(r"\s+", " ", g).strip().rstrip(".") for g in re.split(r"\n?\d\.\s", "\n" + obj) if g.strip()]
sess = [m.group(1).strip() for m in re.finditer(r"^\s*\d{1,2}\s{2,}(\S.*?)\s*$", txt(src["student-guide"], "-f 2 -l 3 -layout"), re.M)]
cover = [l.strip() for l in txt(src["suite"], "-l 1").splitlines() if l.strip()]
i = next((k for k, l in enumerate(cover) if not l.isupper() and "·" not in l), None)
sub = "" if i is None else cover[i]
while i is not None and sub.endswith(",") and i + 1 < len(cover): i += 1; sub += " " + cover[i]
sub = re.sub(r",\s+and\s+", " and ", sub).title().replace(" And ", " and ").replace(" Of ", " of ").replace("’S", "’s")
short = re.split(r"(?<=\.)\s", paras[0])[0]
short = re.sub(r"^The .*? course (equips|gives|introduces|helps) pastors and (Christian|church) leaders (with |to )?", "", short)
short = short[0].upper() + short[1:]
data = json.load(open("courses/courses.json")) if os.path.exists("courses/courses.json") else []
data = [c for c in data if c["slug"] != slug] + [dict(slug=slug, title=title, group=group, sub=sub, short=short, about=paras, goals=goals, sessions=sess)]
json.dump(data, open("courses/courses.json", "w"), indent=1, ensure_ascii=False)
print(json.dumps(data[-1], indent=1, ensure_ascii=False))
