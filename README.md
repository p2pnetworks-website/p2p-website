# Pastor to Pastor Training Networks website

Static site for p2pnetworks.org, hosted on Netlify.

- Every push to `main` publishes the live site automatically.
- Changes are proposed on a branch with a pull request; Netlify builds a preview link for review before merging.
- No build step: the files in this folder are the site.

Site rules:
- Contact shown publicly is info@p2pnetworks.org only (no phone numbers).
- Form submissions go to tad@p2pnetworks.org (setting at the top of `site.js`).
- Giving links use the general Tithe.ly form (setting at the top of `site.js`).
- Armenia is described only as training pastors from restricted Islamic nations.
- No $300-per-pastor figure; no Baptist Faith and Message line.

Hosting: Netlify team "Pastor to Pastor Training Networks" (project p2pwebtest). Every pull request gets a free Deploy Preview; merging to main publishes (15 credits per production deploy), so changes are batched.

## Launch checklist (domain switch)
- Change the share image back to the real domain: replace `https://p2pwebtest.netlify.app/images/share.jpg` with `https://www.p2pnetworks.org/images/share.jpg` in every page (it points at the test site only until p2pnetworks.org is live).
