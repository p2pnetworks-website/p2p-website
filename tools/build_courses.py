"""Builds courses.html and one page per course from COURSES below.
Run from the repo root: python3 tools/build_courses.py
Each available course has its files in courses/<slug>/ (cover-640.webp, cover-1280.webp, cover.jpg + public PDFs)."""
import html, os, re
E = html.escape
BASE = "https://www.p2pnetworks.org/"

PUBLIC = [  # key, label, what it is
  ("coursebook", "Coursebook", "The full course text, 2027 edition"),
  ("student-guide", "Student Guide", "Big ideas, key verses and room for notes, session by session"),
  ("synopsis", "Course Synopsis", "Purpose, objectives, outcomes and how the course is taught"),
  ("discussion-guides", "Peer Discussion Guides", "Four mentor-led guides for groups of 5 to 8 pastors"),
  ("assignments", "Student Assignments", "Two written or oral assignments that apply the course"),
]
INSTRUCTOR_FILES = [  # key, extension, label, what
  ("teaching-guide", "pdf", "Master Teaching Guide", "Full teaching notes for presenters"),
  ("slides", "pptx", "Teaching Slides (PowerPoint)", "The slide deck to teach from"),
  ("slides", "pdf", "Teaching Slides (PDF)", "The slides, 8 per page, for printing"),
  ("exam", "pdf", "Course Exam", "The end-of-course exam"),
  ("exam-answer-key", "pdf", "Exam Answer Key", "For instructors and facilitators only"),
  ("resource-suite", "pdf", "Complete Resource Suite", "Every course resource in one file"),
]
INSTRUCTOR = ["Master Teaching Guide for presenters", "Teaching slides (PowerPoint and PDF)",
              "Course exam and answer key", "The complete Resource Suite in one file"]

import json
COURSES = json.load(open("courses/courses.json"))
COURSES.sort(key=lambda c: c["title"])
ORDER = {"Theological": ["Theology of God","Theology of Salvation","Theology of Church","Old Testament Survey","New Testament Survey","Hermeneutics"],
        "Principle": ["Missions and Church Planting","Discipleship","Evangelism","Preaching","Pastoral Ministry","Applied Church History"]}

tpl = open("values.html").read()
head_end = tpl.index("</head>")
hdr_start = tpl.index("<body>")
hdr_end = tpl.index('<section class="page-hero')
foot_start = tpl.index('<section class="signup-band')

def head(title, desc, url):
    h = tpl[:head_end]
    h = re.sub(r"<title>.*?</title>", f"<title>{E(title)}</title>", h)
    h = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1)+E(desc), h)
    h = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1)+E(title), h)
    h = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1)+E(desc), h)
    h = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1)+BASE+url, h)
    h = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1)+BASE+url, h)
    return h

def page(title, desc, url, crumb, h1, lede, body, bg="images/banners/uganda.jpg"):
    hero = f'''<section class="page-hero on-dark">
  <div class="bg" style="background-image:url({bg});background-position:center 40%" aria-hidden="true"></div>
  <div class="wrap">
    <div class="crumbs"><a href="index.html">Home</a> &nbsp;/&nbsp; {crumb}</div>
    <h1>{h1}</h1>
    <svg class="swash" viewBox="0 0 220 14" aria-hidden="true"><path d="M3 10 C 60 2, 150 2, 217 8" stroke="#e8701a" stroke-width="5" fill="none" stroke-linecap="round"/></svg>
    <p class="lede">{lede}</p>
  </div>
</section>
'''
    return head(title, desc, url) + tpl[head_end:hdr_end] + hero + '<main id="main" class="content course-page">\n' + body + '\n</main>\n' + tpl[foot_start:]

def size(p):
    b = os.path.getsize(p); return f"{b/1048576:.1f} MB" if b > 1048576 else f"{round(b/1024)} KB"

# ---------- library ----------
avail = {c["title"]: c for c in COURSES}
cards = ""
for g, label in [("Theological", "Theological courses"), ("Principle", "Principle courses")]:
    names = [n for n in ORDER[g] if n in avail] + sorted(c["title"] for c in COURSES if c["group"] == g and c["title"] not in ORDER[g])
    if not names: continue
    cards += f'<h2 class="lib-h">{label}</h2>\n<div class="course-grid">\n'
    for n in names:
        c = avail.get(n)
        if c:
            cards += f'''<a class="course-card" href="course-{c["slug"]}.html"><img src="courses/{c["slug"]}/cover-640.webp" srcset="courses/{c["slug"]}/cover-640.webp 640w, courses/{c["slug"]}/cover-1280.webp 1280w" sizes="(max-width:600px) 92vw, 300px" alt="{E(c["title"])} course cover" width="640" height="828" loading="lazy"><div class="cc-body"><h3>{E(c["title"])}</h3><p>{E(c["short"])}</p><span class="cc-link">View course &amp; downloads →</span></div></a>\n'''
        else:
            cards += f'<div class="course-card soon"><div class="cc-ph"><span>{E(n)}</span></div><div class="cc-body"><h3>{E(n)}</h3><p class="cc-soon">Coming soon</p></div></div>\n'
    cards += '</div>\n'
lib_body = f'''<div class="wrap">
  <div class="lib-intro">
    <p class="big">These are the courses P2P teaches pastors on the field, with more being added as they are updated. Each course is twelve teaching hours, usually taught as a two-day intensive, and course materials are freely given and may be copied for training pastors.</p>
    <p>Each course comes with a complete teaching suite: a coursebook, a student guide, discussion guides, assignments, an exam and slides. Open any course to see what it covers and request access to its materials. Fill in the short request form and you'll see the password to the <a href="downloads.html">course downloads</a> right away.</p>
  </div>
{cards}
</div>
<section class="lib-give on-dark" id="give-reach">
  <div class="wrap">
    <div class="lg-head">
      <div class="eyebrow">Help us reach further</div>
      <h2>Put these courses in <i>every pastor\u2019s language.</i></h2>
      <p>Every course here is free because donors cover the cost. Your gift helps open new regions and translate the course library, so more pastors can be trained in the language they think and preach in.</p>
    </div>
    <div class="lg-cards">
      <div class="lg-card">
        <h3>Unlock the Middle East &amp; North Africa</h3>
        <p>We are developing key partnerships now to expand training into these areas. Help us be ready as doors open.</p>
        <a class="btn btn-orange" href="donate.html?fund=mena#give">Give to the MENA region</a>
      </div>
      <div class="lg-card">
        <h3>Translate the course library</h3>
        <p>The courses are being translated into new languages, including Arabic, and every translation is proofread before it reaches pastors. Help us put every course in the language pastors need.</p>
        <div class="lg-amts" role="group" aria-label="Give toward course translation">
          <a class="btn btn-orange" href="donate.html?fund=translation&amp;amount=1000#give">Give $1,000</a>
          <a class="btn btn-line-light" href="donate.html?fund=translation&amp;amount=250#give">$250</a>
          <a class="btn btn-line-light" href="donate.html?fund=translation&amp;amount=100#give">$100</a>
          <a class="btn btn-line-light" href="donate.html?fund=translation#give">Other</a>
        </div>
      </div>
    </div>
  </div>
</section>'''
open("courses.html", "w").write(page("Course Library: Free Pastor Training Courses | Pastor to Pastor",
  "The twelve courses Pastor to Pastor Training Networks teaches pastors around the world. Free coursebooks, student guides and discussion guides for churches and training networks.",
  "courses.html", "Resources", "Course Library", "Free, Bible-centered courses for training pastors and church leaders.", lib_body + REQUEST if False else lib_body + "\n__REQUEST__"))

# ---------- course pages ----------
def request_block(course_title=""):
    opt = "".join(f'<option{" selected" if c["title"]==course_title else ""}>{E(c["title"])}</option>' for c in COURSES)
    return f'''<section class="course-request" id="request">
  <div class="wrap">
    <div class="cr-copy">
      <div class="eyebrow">For pastors, instructors and training networks</div>
      <h2>Request access to the course materials</h2>
      <p>Tell us a little about yourself and how you'll use the course. As soon as you send the form, you'll see the password to the course downloads. It unlocks everything for every course: the coursebook, student guide, discussion guides and assignments, plus the instructor materials:</p>
      <ul>{"".join(f"<li>{E(x)}</li>" for x in INSTRUCTOR)}</ul>
      <p class="cr-have">Already have the password? <a href="downloads.html">Unlock the downloads →</a></p>
    </div>
    <div class="form-card" data-form data-endpoint="email" data-source="Course materials request">
      <form class="form" name="course-request" method="POST" data-reveal="true" data-netlify="true" netlify-honeypot="_honey" novalidate data-required="first_name,last_name,email,phone,church,country,course,message" data-email="email"><input type="hidden" name="form-name" value="course-request">
        <input type="hidden" name="_subject" value="Course materials request from the website">
        <p style="position:absolute;left:-9999px" aria-hidden="true"><label>Leave this empty <input name="_honey" tabindex="-1" autocomplete="off"></label></p>
        <div class="row2"><label class="field">First name<input name="first_name" autocomplete="given-name" required></label><label class="field">Last name<input name="last_name" autocomplete="family-name" required></label></div>
        <div class="row2"><label class="field">Email<input name="email" type="email" autocomplete="email" required></label><label class="field">Phone (with country code)<input name="phone" type="tel" autocomplete="tel" placeholder="+1 479 555 0123" required></label></div>
        <div class="row2"><label class="field">Church or ministry<input name="church" autocomplete="organization" required></label><label class="field">Country<input name="country" autocomplete="country-name" required></label></div>
        <label class="field">Course<select name="course">{opt}<option>Other / several courses</option></select></label>
        <label class="field">Where and how will you teach it?<textarea name="message" rows="3" required></textarea></label>
        <label class="check"><input type="checkbox" name="updates" value="yes"><span>Send me P2P updates and prayer needs</span></label>
        <p class="err" role="alert" hidden></p>
        <button class="btn btn-orange" type="submit">Request access</button>
      </form>
      <div class="thanks" hidden><h2>Thank you.</h2><div class="pw-reveal" hidden><p>Here is the password to the course downloads. Your downloads are already unlocked on this device for 30 days; keep the password to use on another device.</p><p class="pw-box"><code class="pw-value"></code><button class="btn btn-line-dark pw-copy" type="button">Copy</button></p><p class="pw-go"><a class="btn btn-orange" href="#downloads">Download this course</a> <a class="btn btn-line-dark" href="/dl/">All course downloads</a></p><p class="fine">We'll be in touch about how we can help you teach the course.</p></div><p class="pw-fallback">We received your request. We'll email you the password to the course downloads shortly.</p></div>
    </div>
  </div>
</section>'''

lib = open("courses.html").read().replace("__REQUEST__", "")
open("courses.html", "w").write(lib)

for c in COURSES:
    s = c["slug"]; d = f"courses/{s}"; pdfs = f"dl/{s}"
    lock = '<span class="dl-ico" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>'
    dli = "".join(f'<li><a href="/{pdfs}/{s}-{k}.{x}" download>{lock}<span><b>{E(lab)}</b><small>{E(what)} · {size(f"{pdfs}/{s}-{k}.{x}")}</small></span></a></li>' for k, x, lab, what in INSTRUCTOR_FILES if os.path.exists(f"{pdfs}/{s}-{k}.{x}"))
    dl = "".join(f'<li><a href="/{pdfs}/{s}-{k}.pdf" download><span class="dl-ico" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span><span><b>{E(lab)}</b><small>{E(what)} · {size(f"{pdfs}/{s}-{k}.pdf")}</small></span></a></li>' for k, lab, what in PUBLIC)
    body = f'''<div class="wrap course-top">
  <div class="course-cover"><img src="{d}/cover-640.webp" srcset="{d}/cover-640.webp 640w, {d}/cover-1280.webp 1280w" sizes="(max-width:860px) 300px, 340px" alt="{E(c["title"])} course cover" width="640" height="828"></div>
  <div class="course-info">
    <div class="eyebrow">{E(c["group"])} course · {len(c["sessions"])} sessions · 12 teaching hours</div>
    <h2>{E(c["title"])}: <i>{E(c["sub"])}</i></h2>
    {"".join(f"<p>{E(p)}</p>" for p in c["about"])}
    <div class="btn-row"><a class="btn btn-orange" href="#request">Request access</a><a class="btn btn-line-dark" href="#downloads">Course downloads</a></div>
  </div>
</div>
<div class="wrap course-cols">
  <div><h2>What pastors will learn</h2><ul class="ticks">{"".join(f"<li>{E(g)}</li>" for g in c["goals"])}</ul></div>
  <div><h2>The {len(c["sessions"])} sessions</h2><ol class="sessions">{"".join(f"<li>{E(x)}</li>" for x in c["sessions"])}</ol></div>
</div>
<div class="wrap" id="downloads">
  <h2>Course downloads</h2>
  <p class="dl-note">Freely given for training pastors, and free to print and copy for your cohort. The downloads are password protected: <a href="#request">request access</a> and you'll get the password right away, or <a href="downloads.html">enter the password</a> if you have it.</p>
  <h3 class="dl-h">Student materials</h3>
  <ul class="dl-list">{dl}</ul>
  <h3 class="dl-h">Instructor materials</h3>
  <ul class="dl-list">{dli}</ul>
  <p class="dl-give">These courses are free because donors cover the cost. <a href="courses.html#give-reach">Help translate them for pastors in new regions →</a></p>
  <p class="dl-back"><a href="courses.html">← Back to the Course Library</a></p>
</div>
{request_block(c["title"])}'''
    open(f"course-{s}.html", "w").write(page(f"{c['title']}: Free Course for Pastors | Pastor to Pastor",
        c["short"] + " A free P2P course with coursebook, student guide and discussion guides.",
        f"course-{s}.html", '<a href="courses.html">Course Library</a>', E(c["title"]), E(c["sub"]), body, bg="images/banners/uganda.jpg"))
print("built", len(COURSES), "courses")

# ---------- approach.html: link each published course in "The twelve courses" ----------
import re as _re
APPROACH_NAMES = {"Old Testament Survey": "Old Testament", "New Testament Survey": "New Testament", "Missions and Church Planting": "Missions"}
_a = open("approach.html").read()
for c in COURSES:
    n = APPROACH_NAMES.get(c["title"], c["title"])
    _a = _a.replace(f"<li>{n}</li>", f'<li><a href="course-{c["slug"]}.html">{n}</a></li>')
open("approach.html", "w").write(_a)


# ---------- downloads.html (public password page) and dl/index.html (protected list) ----------
pw_body = '''<div class="wrap dl-gate">
  <div class="form-card">
    <h2>Enter the course downloads password</h2>
    <p>Request access on any course page and you'll see the password right away. It unlocks the downloads for every course on this device for 30 days.</p>
    <p class="err" id="pwErr" role="alert" hidden>That password didn't work. Please check it and try again.</p>
    <form class="form" method="POST" action="/api/unlock">
      <input type="hidden" name="next" id="pwNext" value="/dl/">
      <label class="field">Password<input name="password" type="password" autocomplete="current-password" required></label>
      <button class="btn btn-orange" type="submit">Unlock downloads</button>
    </form>
    <p class="dl-back">Don't have the password? Open any course in the <a href="courses.html">Course Library</a> and fill in the short request form.</p>
  </div>
</div>
<script>(function(){var q=new URLSearchParams(location.search);var n=q.get("next");if(n&&n.indexOf("/dl/")===0)document.getElementById("pwNext").value=n;if(q.get("error"))document.getElementById("pwErr").hidden=false;})();</script>'''
open("downloads.html","w").write(page("Course Downloads | Pastor to Pastor", "Password-protected downloads of P2P course materials for pastors and training networks.", "downloads.html", '<a href="courses.html">Course Library</a>', "Course downloads", "For pastors, instructors and training networks.", pw_body))

rows = ""
for c in COURSES:
    s = c["slug"]; pdfs = f"dl/{s}"
    items = "".join(f'<li><a href="/{pdfs}/{s}-{k}.pdf" download><span class="dl-ico" aria-hidden="true">PDF</span><span><b>{E(lab)}</b><small>{size(f"{pdfs}/{s}-{k}.pdf")}</small></span></a></li>' for k, lab, what in PUBLIC)
    items_i = "".join(f'<li><a href="/{pdfs}/{s}-{k}.{x}" download><span class="dl-ico" aria-hidden="true">{"PPT" if x=="pptx" else "PDF"}</span><span><b>{E(lab)}</b><small>{size(f"{pdfs}/{s}-{k}.{x}")}</small></span></a></li>' for k, x, lab, what in INSTRUCTOR_FILES if os.path.exists(f"{pdfs}/{s}-{k}.{x}"))
    rows += f'<section class="dl-course"><img src="/courses/{s}/cover-640.webp" alt="" width="640" height="828" loading="lazy"><div><h2><a href="/course-{s}.html">{E(c["title"])}</a></h2><h3 class="dl-h">Student materials</h3><ul class="dl-list">{items}</ul><h3 class="dl-h">Instructor materials</h3><ul class="dl-list">{items_i}</ul></div></section>\n'
idx = page("Course Downloads (unlocked) | Pastor to Pastor", "P2P course downloads.", "dl/", '<a href="courses.html">Course Library</a>', "Course downloads", "Every course's student and instructor materials. Freely given for training pastors: please print and copy them for your cohort.", f'<div class="wrap">{rows}</div>')
idx = idx.replace('<head>', '<head>\n<base href="/">\n<meta name="robots" content="noindex, nofollow">', 1)
open("dl/index.html","w").write(idx)
