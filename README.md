# A Little Gathering

A responsive baby-shower invitation and RSVP site built with React and Vite. RSVP submissions are appended to a Google Sheet through a Vercel serverless function; the project does not use a database.

## Customize the invitation

Edit the invitation, host names, event date, venue, and RSVP deadline in `src/App.jsx`. Replace the visible “to be announced” copy with the event details before sharing the site.

## Connect Google Sheets

1. Create a Google Sheet and add a tab named `RSVPs`.
2. Add these column headings in the first row: `Timestamp`, `Name`, `Email`, `Attendance`, `Guest count`, `Note`, `Source`, `Prediction`.
   If you already created the sheet, add `Prediction` as the heading in column H.
3. In Google Cloud, enable the Google Sheets API and create a service account with a JSON key.
4. Share the spreadsheet with the service account email address and give it Editor access.
5. In your Vercel project, add these environment variables for the environments you will use:
   - `GOOGLE_SHEET_ID` — the spreadsheet ID from its URL.
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL` — the service account email from the JSON key.
   - `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` — the `private_key` value from the JSON key. Paste it as-is; escaped newlines are supported.
6. Deploy or redeploy the project on Vercel. The API route is `api/rsvp.js`; its credentials remain server-side.

Keep the service-account key private. Do not add it to source files, commit it, or use a `VITE_`-prefixed variable for it.

## Run locally

```sh
npm install
npm run dev
```

The Vite server runs the page, but does not execute Vercel API routes. To test RSVP submissions locally, install the Vercel CLI, link the project, configure the three environment variables with Vercel, then run `vercel dev`.

## Build and lint

```sh
npm run build
npm run lint
```
