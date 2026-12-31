# CasaYatra Tours & Travels

A responsive, multi-page Next.js travel website and Firebase content management system, designed in CasaYatra green, cream and gold. The original logo and two supplied marketing references are included, with a separate illustrative mountain hero photo.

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

1. Create a Firebase project and register a Web app. Enable Authentication → Email/Password and create Cloud Firestore in production mode.
2. Copy `.env.example` to `.env.local`. Fill NEXT_PUBLIC_FIREBASE_API_KEY, AUTH_DOMAIN, PROJECT_ID and APP_ID using the Web app config. Set NEXT_PUBLIC_SITE_URL to your actual HTTPS domain.
3. In Firebase Console → Authentication → Users, create the initial administrator manually, with a strong unique password. Copy that user's UID.
4. In Firestore Console create collection `admins`, document ID **exactly the user's UID**, and Boolean field `active: true`. Ordinary clients cannot change this allowlist. To revoke access, set active to false. Do not enable public admin signup.
5. Install the Firebase CLI, authenticate to your project and deploy the rules and indexes:
   ```
   firebase deploy --only firestore:rules,firestore:indexes --project YOUR_PROJECT_ID
   ```
6. Create a server service account with only the permissions required for Firestore data access. Set FIREBASE_ADMIN_CLIENT_EMAIL and FIREBASE_ADMIN_PRIVATE_KEY in your local environment or Vercel environment settings (not Git). The server uses the Admin SDK for rendering published pages, sitemap, and protected enquiry writes. Never expose the service account key to client code.
7. Go to the website root and append `/#/manage-cy-8f29c`. Sign in and select **Initialize website** once. This creates the initial published content and private legal drafts. After initialization edit settings and publish your own content.
8. Add the final host to Firebase Auth's authorized domains. Configure password reset email templates as needed. Review rules and run Firebase Emulator tests with your own project before public launch.

The hash is a convenience entry point, not a secret or access control; the repository is public. Firestore uses the protected role document and authenticated sessions. An unauthenticated or non-admin account cannot access private records or modify published content. Do not store any admin password or server credential in this repo.

## Enquiry security

The public form is intentionally disabled until configured. Create a Cloudflare Turnstile widget for the website domain and set NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY. Set ENQUIRY_RATE_SECRET to a randomly generated server-only string. The API validates submissions, verifies Turnstile, uses a Firestore transaction to enforce five enquiries per hour per hashed IP, and writes private enquiries. Configure Firestore TTL on enquiryRate.expiresAt to clean up rate limit records. Test CAPTCHA and limit behaviour on the deployed hostname. Do not publish forms until your privacy notice and relevant business details are reviewed.

WhatsApp is hidden until a valid international number is published under Branding & website. Enter country code plus mobile number (for India, 91 followed by the number).

## Vercel deployment

Import this repository in Vercel as a Next.js project. Add the environment variables listed above, including server-only credentials and CAPTCHA variables. Vercel runs `npm ci` and `npm run build`. Redeploy after changing environment variables. Normal CMS edits do not need redeployment.

## Public pages

- /, /tours, /packages, /upcoming-tours, /about-us, /contact-us
- /tours/couple-trips, /tours/girls-trips, /tours/corporate-trips, /tours/group-tours
- /packages/private-packages
- /tours/details/[slug], /packages/details/[slug], /upcoming-tours/[slug]
- /[custom-page-slug] generated when a CMS page is published
- Legal pages become visible when real policy content is published.
- /sitemap.xml and /robots.txt

Public pages are server-rendered and have per-page SEO metadata. The client listens for published settings and content changes. Server-rendered pages and sitemap require the server-side Firebase variables; otherwise the app renders the bundled initial content. Set the canonical website origin before publishing.

## CMS

- Global branding, logo, hero, colors, contact and WhatsApp, navigation
- Independent editable pages and dynamic categories; draft, publish, unpublish, duplicate, delete
- Structured page blocks, content preview, tour and package listing, day-wise itinerary, gallery and departure details
- Uploaded WebP images stored as compressed Base64 documents below Firestore limits. Draft uploads become public when first published; previously published images remain accessible until deleted. Replacing a media record changes its image everywhere.
- Private enquiries, status controls and CSV export
- Previous content revisions restored as drafts
- JSON backup/merge restore; keep exported private data safe

## Before launch

The bundled Gujarat tour has only the information provided in the brand references. Price, dates, seat inventory, duration, telephone, email, testimonials and legal policies must be supplied by the owner; no fake values or reviews are inserted. Confirm all business claims and imagery before publishing. Category thumbnails are sourced from the provided marketing banner; the mountain hero is illustrative, not an exact destination claim. Admin content preview is a simplified text preview, not a live visual drag-and-drop editor. Only administrator-created content is live; the application does not process payments or bookings. The media list is limited to 100 and enquiry list to 200 records; expand pagination as your volume grows.

## Security/testing

Server-only secrets are excluded by gitignore. Public content and private drafts are stored separately. Public Firestore rules only allow reads of published content. Firebase admin SDK operations occur on the server, never the browser. This repository includes unit tests for independent paths, public/draft visibility and WhatsApp links. End-to-end authentication, real Firestore access, CAPTCHA, and Vercel deployment require your own configured Firebase and Vercel accounts.
