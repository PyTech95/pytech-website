# Admin-managed jobs and grouped admin menu (2026-12-14)

What changed:
- Admin → Jobs: add, edit, delete and switch each careers role on or off. A new role appears on /careers as soon as it is saved; a role that is switched off disappears and stops accepting applications.
- The 9 existing roles appear in Admin → Jobs automatically. Nothing needs to be re-entered and no database migration is needed (roles are stored in a new `cms_jobs` collection only when they are first edited).
- /careers lists roles from the database, grouped by department, and the apply dialog shows each role's responsibilities and requirements.
- Admin menu: the tab row that wrapped onto a second line is now a grouped menu — Enquiries, Careers, Website content, Settings. It is a sidebar on screens 1280px and wider and labelled rows on smaller screens.

Deploy:
1. Pull this branch (or `main` after the pull request is merged) on the server. Keep the existing environment files.
2. In `frontend`: install with the existing command, run `yarn build` with the existing environment, then restart the website service.
3. Check: open /admin → Jobs, switch one role off, confirm it is gone from /careers, switch it back on.

No dependency or environment changes. Existing applications, leads and content are not touched.

Tests (from the repository root): `node --test tests/careers-jobs.test.cjs tests/careers-shortlist.test.cjs`

---

# Careers shortlist and Work card update

Changes:
- Current Location is mandatory (trimmed, maximum 200 characters), saved in applications, shown in admin and notification email.
- Admin-only star/unstar endpoint; persistent shortlist, count and Starred filter. Older applications load in batches of 500.
- Consistent 16:10 image frames with absolutely positioned contained images, padding, no image distortion, and missing/broken-image fallback. Shared grid covers Work and other pages using ProjectGrid.
- Existing records remain readable without migration; absent starred fields are treated as false.

Validation:
- Run from repository root: node --test tests/careers-shortlist.test.cjs (4 tests pass).
- Modified JavaScript/JSX syntax passes; Next.js production compilation succeeds.
- Full production build cannot finish here because MONGO_URL and DB_NAME are unavailable during prerendering. Run with existing production environment before deploying.
- Browser visual verification was unavailable because a browser executable is not installed. Real project-image URLs, live Mongo persistence, SMTP delivery and resume downloads require a staging/live smoke check.

Apply:
1. Back up the existing checkout and keep its environment files and uploads.
2. Copy these five changed files into the existing repository:
   frontend/app/admin/page.js
   frontend/app/api/[[...path]]/route.js
   frontend/components/site/careers-client.js
   frontend/components/site/project-grid.js
   frontend/lib/mailer.js
3. Optionally add tests/careers-shortlist.test.cjs and run the command above.
4. In frontend, use the existing dependency install, run yarn build with your existing environment, then restart the existing website service.
5. Submit a location-required application, star it in admin, refresh, check Starred count/filter, and inspect Work at mobile and desktop widths.

No dependency or environment changes are needed. No database records were changed here.
GitHub update was blocked: connected integration has pull=true, push=false; branch creation returned HTTP 403.
