# Gate Ministries Durban Central: church platform

The website and members' platform for Gate DC.

- **Public:** home, watch services (YouTube), teachings, events with add-to-calendar, prayer requests, plan your visit and house churches, about, give, privacy notice
- **Members (sign-in, approved by a pastor):** Sunday School for parents, study material, my prayer requests, my account (details, email preferences, delete my data)
- **Admin:** prayer inbox, services, teachings and study uploads, Sunday School posts, events, announcements, people and roles, settings
- **Email notifications:** new prayer requests and sign-ups for the pastors, plus Sunday School posts and event announcements for members who opt in

Stack: React, Vite, TypeScript and Tailwind, with Firebase (Auth, Firestore, Cloud Functions and optionally Storage). The website deploys to GitHub Pages; the rules and functions deploy to Firebase. Both run through GitHub Actions.

## Demo mode

If no Firebase keys are set, the site runs in **demo mode**: content is saved in the browser, and the sign-in page has buttons to try every role.

```sh
npm install
npm run dev            # local site
npm run build:preview  # single-folder preview build (in-memory routing)
```

## Roles

| Role | Can do |
| --- | --- |
| Awaiting approval | Send prayer requests, see public teachings and events |
| Member | Sunday School, study material, members-only events, own prayer requests |
| Sunday School teacher | Members' access plus posting Sunday School content |
| Ministry team | Content, services, events, announcements, prayer-team requests |
| Pastor / admin | Everything, including "pastors only" prayers, people and settings |

New accounts always start as *Awaiting approval*. The Firestore rules enforce every role, not just the screens.

---

## Going live: step by step

### 1. GitHub

1. Create an **empty** repo named `gate-dc` and push this code to `main`.
2. Go to *Settings › Pages › Source* and choose **GitHub Actions**. Every push to `main` then deploys the site to `https://<user>.github.io/gate-dc/`.
3. GitHub Pages on a private repo needs a paid GitHub plan. On a free plan, make the repo public; it contains no secrets.

### 2. Firebase project

1. At console.firebase.google.com, create a project (for example `gate-dc`) and add a **Web app**. Keep its config values for step 4.
2. **Firestore:** create the database in region **africa-south1 (Johannesburg)**.
3. **Authentication:** enable *Email/Password* and *Google*. Under *Settings › Authorised domains*, add `<user>.github.io`, plus `gatedc.co.za` later.
4. **Blaze plan:** upgrade the project to pay-as-you-go. Email notifications (Cloud Functions) and file uploads (Storage) need it. Church-sized use stays inside the free allowance, but set a budget alert (for example R100/month) under *Usage and billing*.
5. **Storage (optional):** create the default bucket. Without it, upload buttons are hidden and the team pastes Google Drive or YouTube links instead.

### 3. Email sending

1. In the Firebase console, install the **Trigger Email from Firestore** extension (by Firebase):
   - Collection: `mail`
   - SMTP connection: use any SMTP provider. For example, Brevo's free tier allows 300 emails a day: `smtps://<login>@smtp-relay.brevo.com:465` with its SMTP key as the password. A Google Workspace mailbox with an app password also works.
   - Default FROM address: for example `Gate DC <info@gatedc.co.za>`
2. The functions in `functions/` decide who gets what and write to `mail`. The extension does the sending and retries.

### 4. GitHub secrets and variables

Add these under *Settings › Secrets and variables › Actions*.

**Secrets:**
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET` (only if using Storage), `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`
- `FIREBASE_SERVICE_ACCOUNT`: the JSON key for a service account with the **Firebase Admin** role (Google Cloud console › IAM › Service accounts). This lets GitHub deploy the rules and functions.
- `VITE_YOUTUBE_API_KEY` (optional): lists channel uploads automatically. Restrict it to the YouTube Data API v3 and to your site's address.

**Variables:**
- `SITE_URL`: the site's public address, used for links in emails.
- `VITE_BASE`: set to `/` once a custom domain is in place.

After you push, two workflows run:
- **Deploy to GitHub Pages** builds the site.
- **Deploy Firebase rules and functions** publishes `firestore.rules`, `storage.rules` and the email functions. It skips itself until `FIREBASE_SERVICE_ACCOUNT` is set.

### 5. First admin and starting content

1. Sign up on the live site with the pastor's email.
2. Then run, using the same service-account key:
   ```sh
   cd functions && npm install
   GOOGLE_APPLICATION_CREDENTIALS=key.json node scripts/make-admin.mjs pastor@example.com
   GOOGLE_APPLICATION_CREDENTIALS=key.json node scripts/seed.mjs   # recent sermons + giving defaults
   ```
3. From then on, roles are managed in *Admin › People*. Fill in the YouTube channel ID and the bank account number in *Admin › Settings*.

### 6. Custom domain

Add `gatedc.co.za` in *Settings › Pages*. Set the `VITE_BASE` variable to `/` and `SITE_URL` to `https://gatedc.co.za`. Then add the domain to Firebase's authorised domains.

---

## Privacy (POPIA)

- **Privacy notice:** `/privacy` is a draft for the pastor to confirm. Have someone familiar with POPIA check it, in particular the Information Officer and the retention periods.
- **Consent:** prayer requests and new accounts record `consentAt` and `consentVersion`. If the notice changes, bump `CONSENT_VERSION` in `src/lib/types.ts` and members will be asked to agree again.
- **Retention:** a daily function deletes prayer requests 12 months after they were sent.
- **Members' own data:** members can edit their details, turn emails on or off, delete their prayer requests and delete their account from *My account*.
- **Who reads prayers:** "Pastors only" requests can be read only by the admin role.
- **Files:** a file's download link works for anyone who has it. Firestore rules hide the listings, not the files themselves.
- **Children's photos:** only with parents' consent.

## Notifications

| What happens | Who is emailed | Default |
| --- | --- | --- |
| New prayer request | Admins, plus the ministry team if shared with the prayer team | On (they can turn it off) |
| New account waiting for approval | Admins | On |
| Sunday School lesson or notice posted | Members who turned it on | Off |
| Event published with "Email members" ticked | Members who turned it on | Off |

Each person controls these in *My account*.

## Things to know

- **Church details** (service time, venue, house-church areas, mandate, leaders) live in `src/lib/church.ts`.
- **Logo:** rebuilt as vectors from the official artwork in `src/components/Brand.tsx`. Ready-to-use files are in `public/brand/`.
- **Spam:** if the open prayer form gets spam, turn on Firebase App Check with reCAPTCHA.
