# Store apps are now editable in Admin → Projects (2026-12-19, fourth update)

What changed:
- The 10 built-in apps are copied once into the projects collection the first time /api/projects is called after deploy (`seedLiveApps` in `frontend/lib/live-apps.js`, flag `settings._id = "apps_seed_v1"`). They appear in Admin → Projects under Mobile App Development and can be edited (App Store / Play Store link, icon, description) or deleted like any project.
- An app you already added yourself with the same store link (for example Dhanvantri Global Rise) is not copied again.
- The home page and /work now show apps only from projects; a deleted app does not come back.
- Short App Store links (`https://apps.apple.com/in/app/id<Apple ID>`) are accepted.

Deploy: pull, `npm run build` in `frontend`, `systemctl restart pytech-website`, then open the home page once. Admin → Projects then lists the apps.

Tests: `node --test tests/*.test.cjs`

---

# All Play Store + App Store apps, both buttons on each card (2026-12-19, third update)

What changed:
- `LIVE_APPS` now lists all 10 apps of the PyTech Digital developer accounts: TonYoga, Moonlight Neurocare, FNJEE, Farmer Foods, GoBnB, SocraQuest, NekSathi, Dhanvantri Global Rise, Swansetu, Alee Club.
- Each card shows "Get it on Google Play" and/or "Download on the App Store"; each button opens that store's listing.
- Home page: heading reads "Live on Google Play & App Store"; the first 6 apps are shown with "View all 10 apps" → /work#apps; links to both developer pages.
- SocraQuest is App Store only (its Play Store page is gone). Dhanvantri Global Rise, Swansetu and Alee Club show Google Play only until Apple approves them.

When an iOS app is approved: Admin → Projects → add (or edit) the project and paste the App Store link. The short form `https://apps.apple.com/in/app/id<Apple ID>` works. If the project shares a store link with a built-in app, the two are combined into one card: anything filled in Admin wins, anything left empty (the other store's link, the icon, the description) keeps the built-in value.

---

# Play Store apps shown on the site (2026-12-19, second update)

What changed:
- The three apps live on Google Play under the "PyTech Digital" developer account are now built into the site (`LIVE_APPS` in `frontend/lib/data.js`): NekSathi, TonYoga and Moonlight Neurocare, each with its icon and a "Get it on Google Play" button.
- Home page: new "Live on Google Play" section after "Recently shipped", with a link to the full Google Play developer page and to the live websites list.
- /work → "Live now" shows the same apps plus any project that has a store link in Admin; a "All our apps on Google Play" link opens the developer page.
- Footer: "Our Apps" (/work#apps) and "Live Websites" (/work#websites).

Adding a new app later: either add it in Admin → Projects with its Play Store / App Store link, or add an entry to `LIVE_APPS`. If both exist for the same store link, the Admin project is shown once.

Deploy: same as below (pull, `npm run build` in `frontend`, `systemctl restart pytech-website`).

---

# New phone number, proper light mode, live apps & websites (2026-12-19)

What changed:
- Phone and WhatsApp are now +91 92052 22170 everywhere (footer, Support page, call and WhatsApp buttons, chatbot, FAQ, schema, llms.txt).
- Light mode: the logo is shown dark (it was white on white), the hero globe is light instead of a grey ball, the navbar is solid so page text no longer shows through it, pillar colours (Build/Brand/Market/Automate) are deep enough to read on white, cards have a white face with a soft shadow, and body/secondary text is darker. Dark mode looks the same as before.
- Footer: Build/Brand/Market/Automate headings link to their section on /services; Noida, Gurugram and Global link to location pages; new "Live Apps & Websites" link; phone link has no spaces.
- Our Work (/work): new "Live now" section at the top — "Apps on Play Store & App Store" (install buttons) and "Live websites" (one card per project that has a website URL). Project cards also show Play Store / App Store links.
- Admin → Projects: two new optional fields, "Play Store link" and "App Store link". Only https://play.google.com/… and https://apps.apple.com/… links are accepted. Use "Cover image" for the app icon.
- Web app manifest and the Organization schema logo now use /icon.png (dark background) instead of the white transparent logo.

To show an app: Admin → Projects → add or edit the project → paste its Play Store and/or App Store link → Update. It appears on /work straight away. The apps block stays hidden until at least one project has a store link.

Deploy:
1. On the server: `cd /var/www/pytech-website && git pull origin main` (after the pull request is merged).
2. `cd frontend && npm run build`, then `systemctl restart pytech-website`.
3. Check: toggle light mode on the home page; open /work; call/WhatsApp buttons open 92052 22170.

No dependency, environment or database changes. Existing projects keep working; the store fields are simply empty until filled in.

Tests (from the repository root): `node --test tests/projects-store-links.test.cjs tests/careers-jobs.test.cjs tests/careers-shortlist.test.cjs`

---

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
