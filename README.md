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

## Working notes (handoff for a new chat)

How Tad works on this site:
- Tad (VP of Engagement) gives the go-ahead. Every change goes on a branch with a pull request; Netlify builds a free Deploy Preview (team-protected: view while logged into Netlify). Merge to `main` only when Tad says "go live": each production deploy costs 15 Netlify credits, so batch changes.
- Commit trailers and PR footers follow the session's attribution rules.
- Check the live site after each merge and report in plain language; never paste raw technical detail.

Where things are set:
- `site.js` (top): Tithe.ly form/location and fund IDs (general, mena, trips, translation), Mailchimp audience URL and Sign Up Source field (`MMERGE7`), GA4 id.
- Forms are Netlify Forms. `course-request` (every field required, includes phone) notifies jason@p2pnetworks.org so he can follow up. Since Dec 17, 2026 the person sees the downloads password as soon as the form is sent (before that, Jason emailed it).
- Domain DNS is on Netlify (Google Workspace mail records live there too: MX, SPF, DKIM, DMARC). Do not touch mail records.
- `map-data.js`: the countries map (MENA region shown as one area; no names of sensitive countries or people).
- Page banners: `images/banners/` (photos chosen per page: groups, smiles, people in the material, a mix of Africa and Latin America; crop to about 1.9:1 so faces stay in frame). Home page photo wall: `images/grads/`, captions are country names only.
- Link-preview image: `images/share.jpg` (Uganda cohort, 1200x630).
- Social banners and the "all 12 courses" post are built in a Claude design canvas ("P2P LinkedIn banner"), not in this repo.

- Social links (Facebook, Instagram, LinkedIn, YouTube): footer icons on every page, the "Follow along" strip on `index.html`, and `sameAs` in the `index.html` organization data. The course pages copy their footer from `values.html`; after changing it there, run `python3 tools/build_courses.py`.

Christmas match (The Shepherd's Gift) ended Dec 31, 2026 and was removed from the site: banner, Give page block, doubled amounts, `advent` fund and the Advent devotional sign-up checkbox. Old `donate.html?fund=advent` links open the giving form on the general fund. To bring it back next year, look at this commit in the git history. The gift levels (homepage step 2, Give page, FAQ) are $25, $200, $500, $2,400 (coordinator support is $200 a month). Keep those three places in step.

Open items (as of Dec 17, 2026):
- Our Story video (P2P whiteboard video, 2.5 min): the P2P YouTube channel is live (youtube.com/@P2PNetworks). Once the video link is sent, embed it with a click-to-play thumbnail and youtube-nocookie under the Our Story banner. The homepage "Follow along" card links to the channel and can feature a video the same way.
- Ideas Tad asked about, not yet built: make "free" unmistakable on the Course Library (Free badge on cards, "Request free access" button, a line explaining why there is a form, a request -> approval -> password steps strip).
- Spanish version: planned as /es/ pages with a language switch (one translation file per language, native-speaker review); not started.
