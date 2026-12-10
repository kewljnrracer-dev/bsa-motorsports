# BSA Motorsports website update notes

## Added in this version
- Meeting-specific horizontal photo strips with touch swipe, mouse-wheel/trackpad scrolling, and full-screen photo viewing.
- Google Sheets embed on the Points page, configured from Admin > Points & social links.
- One league-wide driver registration form with a formula selector.
- Meeting Reports page and admin write-up editor.
- Roll of Honour page with separate sections for all four formulas and an admin entry editor.
- Configurable Facebook, Instagram, YouTube and TikTok links in the footer.
- Additional admin controls for reports, honours, points and social links.

## Important before public launch
This project already uses Supabase for its core league data. The new report entries, Roll of Honour entries, social/points URLs, and the association between uploaded photos and meetings currently use browser local storage. They are a working front-end prototype, but they are not yet shared between devices or visitors. The photo files themselves continue to upload to the existing `bsa-photos` bucket and photo records continue to use the existing `photos` table.

Before deployment, these new settings should be moved into Supabase tables with administrator-only write policies. The public registration form also needs a dedicated pending-registration table and approval workflow rather than allowing unreviewed public submissions into the active driver register. The Google Sheets URL should be a published-to-web URL (usually ending in `/pubhtml`) for embedding.

No changes have been deployed to Cloudflare by preparing this package.


## Driver, gallery and honours improvements
- Driver management now creates one driver profile with an optional uploaded race-car image; the existing formula selector/search filters this unified directory.
- Admin Photos now lists uploaded photos with individual remove controls and whole-gallery removal controls (including meeting galleries and the general gallery).
- Roll of Honour entries now support an optional championship trophy/roof image and are stored in the shared `championship_honours` Supabase table. The public page can filter by formula.
- Run `supabase-migration-profile-honours.sql` in Supabase before deploying. Existing gallery photo association to race meetings still uses this browser's local storage, as in the starter project; the photo records and image files themselves are in Supabase.
