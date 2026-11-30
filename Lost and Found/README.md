# CampusFind

A responsive lost and found board for communities. People can publish lost or found reports, search and filter listings, submit ownership claims, and review claim progress. Staff can verify claims and record outcomes.

## Run locally

Open `index.html` in a modern browser. The sample project works with browser storage by default. The Supabase client and SQL schema are included for deployments that need shared cloud data.

## Main features

- Search by item details and filter by type, category, location, and status
- Report an item with a photo, incident details, and distinctive marks
- Submit an ownership claim with private verification details
- Review and resolve claims through the staff workspace
- Track notifications and personal reports in My Activity
- Review recovery totals and frequent report locations

## Configure Supabase (optional)

Add your Supabase project URL and public anonymous key in `js/config.js`, then apply `schema.sql` to your project. Keep service-role keys out of browser code.

## Sample data

Use the staff workspace’s “Restore sample reports” action to reset the browser demo data.
