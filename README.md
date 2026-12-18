# Pastor to Pastor Training Networks website

Static site for p2pnetworks.org, hosted on Netlify.

- Every push to `main` publishes the live site automatically and costs 15 Netlify credits, so changes are batched.
- Changes go on a branch with a pull request; Netlify builds a free preview link. Merge only after Tad approves going live.
- No build step: the files in this folder are the site.

Site rules:
- Contact shown publicly is info@p2pnetworks.org only (no phone numbers).
- Forms are received by Netlify Forms (Netlify sends the notification emails; course requests go to jason@p2pnetworks.org). A checked "updates" box also adds the person to Mailchimp with the Website tag.
- Giving links use the Tithe.ly fund IDs set at the top of `site.js`.
- Armenia is described only as training pastors from restricted Islamic nations.
- No $300-per-pastor figure; no Baptist Faith and Message line.

Hosting: Netlify team "Pastor to Pastor Training Networks", project "p2pnetworks" (p2pnetworks.netlify.app), DNS on Netlify DNS. Newsletter PDFs live in wp-content/uploads/ so old WordPress links keep working.

## Course Library (Resources > Course Library)

Pages: `courses.html` (library) and `course-<slug>.html` (one per course), all generated. Never hand-edit them.

To add or update a course from its resource-suite files (Synopsis, Student Guide, `_2027` coursebook, Peer Discussion Guides, Assignments, Resource Suite):

1. `python3 tools/ingest_course.py <folder with the files> <file-name prefix> <slug> "<Title>" <Theological|Principle>`
   copies the five student PDFs into `dl/<slug>/` (password protected, see below), makes the cover in `courses/<slug>/`, and reads the description, objectives,
   sessions and subtitle into `courses/courses.json`. Check and tidy the JSON entry (subtitle capitalization, a short card blurb).
   For a file refresh where the text hasn't changed, just copy the PDFs over and rerun the cover step.
2. Covers: always `python3 tools/make_cover.py dl/<slug>/<slug>-coursebook.pdf <slug>`, which the ingest script runs. It renders page 1
   of the coursebook (the book's own cover, not the Resource Suite) at high resolution into `cover-640.webp` and `cover-1280.webp` (served with srcset, so phones get the sharp one)
   plus `cover.jpg`. Don't shrink covers to 640px JPEG; that made the cover text blurry.
3. `python3 tools/build_courses.py` rebuilds the library, the course pages, `downloads.html` (password page) and `dl/index.html` (the unlocked list), and links each published course in the list on approach.html.
4. Only published courses appear (no "coming soon" placeholders). The request-access form appears only on course pages. It goes to Jason through Netlify Forms so he can follow up, and the person sees the downloads password right away (see below).
5. Downloads (all behind the password, under `dl/<slug>/`): student files (Coursebook, Student Guide, Synopsis, Peer Discussion Guides, Assignments)
   and instructor files (Master Teaching Guide, slides PDF and PPTX, Exam, Answer Key, Resource Suite; copied by `tools/instructor_files.py`,
   which the ingest script runs). Nothing under `dl/` may ever be linked or served without the password check.

### Password-protected downloads

- Every course PDF lives under `/dl/`. The edge function `netlify/edge-functions/dl-guard.js` serves `/dl/*` only to browsers holding a valid unlock cookie; everyone else is sent to `/downloads.html`.
- Instant access: after a course-request form reaches Netlify Forms, `site.js` posts the same answers to `/api/request-access` (`netlify/edge-functions/request-access.js`), which checks the required fields, sets the 30-day unlock cookie and returns the current password for the thank-you message. If that step fails, the person sees "we'll email you the password" and Jason follows up.
- `/downloads.html` posts the password to `/api/unlock` (`netlify/edge-functions/unlock.js`, helpers in `netlify/lib/dl-auth.js`), which sets a signed cookie for 30 days.
- The password is the Netlify environment variable `DOWNLOAD_PASSWORD` (Site configuration > Environment variables). It is never in the code. To change it: edit the variable, then Deploys > Trigger deploy (one production deploy). Changing it signs everyone out.
- If the variable is missing, nothing unlocks (fails closed).
- Never link PDFs from public pages except through `/dl/`; never commit the password.
