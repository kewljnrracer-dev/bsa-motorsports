# BSA Motorsports — free starter website

This is a responsive starter website for a stock car racing league.

## What works now
- Homepage, driver directory, results, points table, gallery, calendar and admin area
- Add drivers, race meetings and finishing positions
- Championship points recalculate automatically
- Add photos to the gallery
- Data is saved in the current browser using localStorage

## Important limitation
This is a **local prototype**, not yet a live multi-user league system. Data and uploaded photos stay in the browser/device where they were entered. Do not use it as your only record store. Before public launch, connect a shared database, secure administrator login and shared image storage (for example Supabase).

## Run it
1. Extract the ZIP.
2. Open `index.html` in a modern browser.
3. Go to Admin and add your league name, drivers, race meetings, results and photos.

You can also publish these static files using a free static host such as Cloudflare Pages or GitHub Pages. Publishing this prototype does not make browser-stored admin data shared between visitors.

## Customise
- Change the demo league name and season in Admin.
- Change the points scale in `app.js` in the `pointsFor` function.
- Replace the demo background photos in `styles.css` with your own licensed league photography.
- Replace the sample drivers and events through Admin or edit the `initial` object in `app.js`.

## Next production step
Connect Supabase for:
- shared driver, event and result records
- administrator sign-in and role permissions
- public read-only league pages
- shared photo storage
