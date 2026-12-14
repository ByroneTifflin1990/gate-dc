# Gate Ministries Durban Central: church platform

The website and members' platform for Gate DC. It has public pages, a members' area for families and a backend for the pastor and ministry team.

- **Public:** home, watch services (YouTube), teachings, prayer requests, plan your visit and house churches, about, give
- **Members (sign-in, approved by a pastor):** Sunday School for parents, study material, my prayer requests
- **Admin:** prayer inbox, services, teachings and study uploads, Sunday School posts, announcements, people and roles, settings

Stack: React, Vite, TypeScript and Tailwind, with Firebase (Auth, Firestore and optionally Storage). It deploys to GitHub Pages using GitHub Actions.

## Demo mode

If no Firebase keys are set, the site runs in **demo mode**: content is saved in the browser's localStorage, and the sign-in page has buttons to try every role. This lets the church review the platform before anything is connected.

```sh
npm install
npm run dev
```

## Roles

| Role | Can do |
| --- | --- |
| Awaiting approval | Send prayer requests, see public teachings |
| Member | Sunday School, study material, own prayer requests |
| Sunday School teacher | Members' access plus posting Sunday School content |
| Ministry team | Content, services, announcements, prayer-team requests |
| Pastor / admin | Everything, including "pastors only" prayers, people and settings |

New accounts always start as *Awaiting approval*. The Firestore rules enforce every role, not just the UI.

## Connecting Firebase

1. Create a project at console.firebase.google.com and add a **Web app**. Copy its config values.
2. **Authentication:** enable *Email/Password* and *Google*. Under *Settings › Authorised domains*, add `<your-github-user>.github.io`, plus the custom domain if you use one.
3. **Firestore:** create the database (region `africa-south1`, Johannesburg). Publish the rules from `firestore.rules`, either by pasting them into the console or with `firebase deploy --only firestore:rules`.
4. **Storage (optional):** new Cloud Storage buckets need the pay-as-you-go *Blaze* plan. Its no-cost allowance is generous for a church, so set a budget alert. Publish `storage.rules`. **Without Storage**, upload buttons are hidden and the team pastes Google Drive, Dropbox or YouTube links instead. Everything else works on the free Spark plan.
5. **First admin:** sign up on the site, then in Firestore open `users/<your uid>` and change `role` to `admin`. From then on, roles are managed in *Admin › People*.
6. In the GitHub repo, go to *Settings › Secrets and variables › Actions* and add these secrets:
   `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET` (leave it out if you're not using Storage), `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
   Optionally add `VITE_YOUTUBE_API_KEY` to list channel uploads automatically. Restrict that key to the YouTube Data API v3 and to your site's referrer.

## Deploying to GitHub Pages

1. In the repo, go to *Settings › Pages › Source* and choose **GitHub Actions**.
2. Every push to `main` builds and deploys the site to `https://<user>.github.io/gate-dc/`.
3. **Custom domain** (for example `gatedc.co.za`): add it in *Settings › Pages*, then add a repository **variable** `VITE_BASE` with the value `/`.

GitHub Pages on a **private** repo needs a paid GitHub plan. On a free plan, make the repo public. It contains no secrets, because the Firebase web config is public by design and protected by the rules.

## Things to know

- **Members-only files:** Firestore rules hide members-only teachings and Sunday School posts. However, a file's download link works for anyone who has the link. The same applies to pasted Google Drive links unless you limit sharing in Drive.
- **Prayer privacy:** "Pastors only" requests can be read only by the admin role.
- **Spam:** prayer requests can be sent without signing in. If spam becomes a problem, turn on Firebase App Check with reCAPTCHA.
- **Church details** (service time, venue, house-church areas, mandate, leaders) live in `src/lib/church.ts`. Giving details, the YouTube channel and the notice bar are edited in *Admin › Settings*.
- **Copy to confirm with the pastor:** the one-line descriptions of the four values, and the leadership bios, are drafted from randolphbarnwell.com.
- **Photos:** the hero gate (`src/components/Gate.tsx`) takes an `image` prop. The leader portraits on the About page are placeholders.
