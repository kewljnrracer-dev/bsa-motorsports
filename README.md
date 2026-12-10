# BSA Motorsports website — Control Centre starter

Includes the BSA-branded stock car league website and supplied BSA logo.

Features: National Bangers, ProStocks, Stockrods, Saloon Stockcars, unified driver profiles with optional race-car images, race calendar, results, championship points, manageable photo galleries, Roll of Honour with trophy/roof images and formula filtering, and an Admin Control Centre.

## Deploy
Upload the contents of this folder to the existing GitHub repository and commit the changes. Cloudflare should automatically deploy the new commit.

## Database migration
Before deploying this update, run `supabase-migration-profile-honours.sql` in the Supabase SQL Editor. It adds `drivers.car_image_url` and creates the shared `championship_honours` table with public read and BSA-admin write policies. The existing `bsa-photos` storage bucket must allow authenticated BSA admins to upload and delete objects; the `photos` table must allow BSA-admin deletion.

## Important
This remains a front-end prototype. The admin area has no secure login and data is stored in the current browser only using localStorage. It is not shared with visitors or other devices. Before official league use, connect secure admin authentication, a shared database and shared photo storage. Driver and race examples are demo data and should be replaced with verified BSA information.
