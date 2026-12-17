"""Copy a course's instructor files into dl/<slug>/ (password protected, like the student files).
python3 tools/instructor_files.py <uploads dir> <file prefix> <slug>
Picks the newest file of each kind when there are duplicates."""
import sys, os, glob, shutil, re
KINDS = [  # key, how to recognise it in the file name, extension
    ("teaching-guide", r"(_mtg|teacher_guide|teaching_guide)", ".pdf"),
    ("slides", r"(slides_8_per_page|slide_deck)", ".pdf"),
    ("slides", r"", ".pptx"),
    ("exam", r"_exam(?!_answer)", ".pdf"),
    ("exam-answer-key", r"exam_answer_key", ".pdf"),
    ("resource-suite", r"resource_suite", ".pdf"),
]
def copy(up, prefix, slug):
    files = [f for f in glob.glob(os.path.join(up, f"*{prefix}*")) if os.path.basename(f).lower().replace(" ", "_")]
    os.makedirs(f"dl/{slug}", exist_ok=True); done = []
    for key, pat, ext in KINDS:
        m = [f for f in files if f.lower().endswith(ext) and re.search(pat, os.path.basename(f).lower())]
        if not m: continue
        f = max(m, key=os.path.getmtime)
        out = f"dl/{slug}/{slug}-{key}{ext}"; shutil.copyfile(f, out); done.append(out)
    return done
if __name__ == "__main__":
    for d in copy(*sys.argv[1:4]): print(d)
