# CasaYatra Tours & Travels

A responsive, multi-page Next.js travel website and Firebase content management system, designed in CasaYatra green, cream and gold. The original logo and two supplied marketing references are included, with real, separately licensed travel photography, an editorial layout, and locally hosted typography.

## Run locally

Requires Node 20.9+ (Node 22 recommended).

```sh
npm ci
npm run dev
npm test
npm run typecheck
npm run build
```

Open http://localhost:3000. No backend configuration is needed to preview the initial public content. A Firebase project is necessary for authenticating, publishing and processing real enquiries.

## Set up Firebase (required before going live)

The project is linked by default to the supplied Firebase Web app in `affiliate-7e847`. The client configuration is in `lib/firebase-config.ts`. Firebase Storage is not used. Optional environment variables can override the Web app configuration.

All CasaYatra documents live under the dedicated document path `casayatra/site`. This avoids collisions with other applications sharing the Firebase project. It does not guarantee isolation if your existing Firestore rules are overly permissive.

1. Open the existing [Firebase project](https://console.firebase.google.com/project/affiliate-7e847/overview). Enable Authentication → Email/Password and create Cloud Firestore if not already enabled.
2. Review the existing Firestore rules before publishing. For a shared project, copy only the `match /casayatra/site { ... }` block from `firestore.rules` into the existing `match /databases/{database}/documents { ... }` block. Preserve all unrelated application rules. Ensure no broad existing wildcard grants access to CasaYatra documents. **Do not deploy the standalone file or replace existing indexes for a shared project without merging and testing.** For a dedicated Firebase project only, the standalone rules and indexes may be deployed via Firebase CLI.
3. In Firebase Console → Authentication → Users, create the initial administrator manually, with a strong unique password. Copy that user's UID. Do not share the password or service-account key in chat or Git.
4. In Firestore Console create collection `casayatra`, document `site`, then subcollection `admins`, document ID **exactly the user's UID**, and Boolean field `active: true`. Ordinary clients cannot change this allowlist. To revoke access, set active to false.
5. Add the deployed hostname to Firebase Auth's authorized domains. Copy `.env.example` to `.env.local` for optional overrides and set NEXT_PUBLIC_SITE_URL to the actual HTTPS domain.
6. Open the website and append `/#cms`. Sign in and select **Initialize website** once. This creates the initial published content and private legal drafts. No existing top-level application data is modified.
7. For secure enquiries, create a server service account with only the required Firestore permissions. Set FIREBASE_ADMIN_CLIENT_EMAIL and FIREBASE_ADMIN_PRIVATE_KEY privately in Vercel, along with the CAPTCHA and rate-limit secrets below. Public pages can also retrieve published content through unauthenticated Firestore REST queries (subject to security rules), so client Web config alone does not grant privileged access.
8. Test authenticated and unauthorized access before public launch. Verify your Firebase Web API key is restricted to Firebase services, and use a separate key for any other Google APIs.


The hash is a convenience entry point, not a secret or access control; the repository is public. Firestore uses the protected role document and authenticated sessions. An unauthenticated or non-admin account cannot access private records or modify published content. Do not store any admin password or server credential in this repo.

## Enquiry security

The public form is intentionally disabled until configured. Create a Cloudflare Turnstile widget for the website domain and set NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY. Set ENQUIRY_RATE_SECRET to a randomly generated server-only string. The API validates submissions, verifies Turnstile, uses a Firestore transaction to enforce five enquiries per hour per hashed IP, and writes private enquiries. Configure Firestore TTL on the enquiryRate collection group field expiresAt (review whether other apps use the same collection group) to clean up rate limit records. Test CAPTCHA and limit behaviour on the deployed hostname. Do not publish forms until your privacy notice and relevant business details are reviewed.

WhatsApp is hidden until a valid international number is published under Branding & website. Enter country code plus mobile number (for India, 91 followed by the number).

## Vercel deployment

Import this repository in Vercel as a Next.js project. Add the environment variables listed above, including server-only credentials and CAPTCHA variables. Vercel runs `npm ci` and `npm run build`. Redeploy after changing environment variables. Normal CMS edits do not need redeployment. Image fields in the CMS have a direct Upload image button: choose a JPG, PNG or WebP file under 20 MB, wait for the private upload to be selected, then publish settings or content. Images are compressed to less than 350,000 base64 characters and saved in Firestore; no Firebase Storage is needed. The Media Library remains available for reuse and replacement. The public website loads the live Firebase SDK after hydration, shares media listeners, delays offscreen CMS image retrieval and serves a smaller responsive default mobile hero. Public SSR reads settings and published content concurrently and deduplicates requests within the same render.

## Public pages

- /, /tours, /packages, /upcoming-tours, /about-us, /contact-us
- /tours/couple-trips, /tours/girls-trips, /tours/corporate-trips, /tours/group-tours
- /packages/private-packages
- /tours/details/[slug], /packages/details/[slug], /upcoming-tours/[slug]
- /[custom-page-slug] generated when a CMS page is published
- Legal pages become visible when real policy content is published.
- /sitemap.xml and /robots.txt

Public pages are server-rendered and have per-page SEO metadata. The client listens for published settings and content changes. Server-rendered pages and sitemap use Firestore Admin SDK when configured, otherwise they use a rules-protected public REST query. The bundled initial content is shown if Firebase cannot be reached or the site has not yet been initialized. Set the canonical website origin before publishing.

## CMS

- Global branding, logo, hero, colors, contact and WhatsApp, navigation
- Independent editable pages and dynamic categories; draft, publish, unpublish, duplicate, delete
- Structured page blocks, content preview, tour and package listing, day-wise itinerary, gallery and departure details
- Uploaded WebP images stored as compressed Base64 documents below Firestore limits. Draft uploads become public when first published; previously published images remain accessible until deleted. Replacing a media record changes its image everywhere.
- Private enquiries, status controls and CSV export
- Previous content revisions restored as drafts
- JSON backup/merge restore; keep exported private data safe

## Before launch

The bundled Gujarat tour has only the information provided in the brand references. Price, dates, seat inventory, duration, telephone, email, testimonials and legal policies must be supplied by the owner; no fake values or reviews are inserted. Confirm all business claims and imagery before publishing. The public site uses real Pexels travel images and a licensed photograph of Somnath Temple; the original marketing banner and tour brochure remain in the project. Photos of people are illustrative, not customer or staff photographs. See /photo-credits.html and public/photo-credits.html for source and license details. Only the original default brochure and sprite references are automatically replaced for display; custom CMS image selections remain unchanged. The homepage destination search navigates to the selected category or Tours and passes the search text to the actual listing filters. Admin content preview is a simplified text preview, not a live visual drag-and-drop editor. Only administrator-created content is live; the application does not process payments or bookings. The media list is limited to 100 and enquiry list to 200 records; expand pagination as your volume grows.

## Security/testing

Server-only secrets are excluded by gitignore. Public content and private drafts are stored separately. Public Firestore rules only allow reads of published content. Firebase admin SDK operations occur on the server, never the browser. This repository includes unit tests for independent paths, public/draft visibility and WhatsApp links. End-to-end authentication, real Firestore access, CAPTCHA, and Vercel deployment require your own configured Firebase and Vercel accounts.
