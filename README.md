# Student Market

A mobile-first marketplace where verified students buy, sell, rent, sublet and give away things near their campus. Only verified students can post, message or reserve, payments are held by the app until the exchange happens, and every failure case has a clear outcome.

Student Market works for any university. Universities, campuses and safe pickup spots are data, not code. The repo ships with the University of Rijeka (Campus Trsat) as demo data, because that is where the idea and the user research came from.

## Screenshots

<table>
<tr>
<td><img src="docs/screenshots/home.png" width="220" alt="Home screen with a listing"></td>
<td><img src="docs/screenshots/preview.png" width="220" alt="Listing preview before publishing"></td>
<td><img src="docs/screenshots/published.png" width="220" alt="Listing published screen"></td>
<td><img src="docs/screenshots/item-page.png" width="220" alt="Item page with seller and pickup spot"></td>
</tr>
<tr>
<td>Home, with a listing nearby</td>
<td>Preview before publishing</td>
<td>Published</td>
<td>Item page</td>
</tr>
</table>

## Live

- Client: _coming with the first deployment_
- API health: _coming with the first deployment_

## Stack

| Part     | Tech                                                                                      |
| -------- | ----------------------------------------------------------------------------------------- |
| Client   | React 19, Vite, React Router, TanStack Query, React Hook Form + Zod, i18next, CSS Modules |
| Server   | Node.js 22, Express 5 (ESM), Zod, Mongoose, JWT in an httpOnly cookie, Multer             |
| Database | MongoDB (Atlas in production)                                                             |
| Tests    | Vitest, Supertest, mongodb-memory-server, Testing Library                                 |
| Hosting  | Vercel (client), Render (API), MongoDB Atlas                                              |

## Project structure

```
client/                 React app
  src/
    components/         shared UI (BottomNav, PageHeader, ...)
    layouts/            page shells
    lib/api.js          fetch wrapper for /api
    pages/              one component per screen
    styles/tokens.css   colours, spacing, radius, type scale
  vercel.json           forwards /api to the API, SPA fallback
server/                 Express API
  src/
    config/             env validation, database connection
    routes/             URL → controller
    controllers/        HTTP in/out
    services/           business logic
    models/             Mongoose schemas
    middleware/         error handling, later auth
    utils/
  seed/                 seed data (universities)
  scripts/seed.js
  tests/
render.yaml             Render blueprint for the API
```

## Run locally

### Prerequisites

- Node 22 (`nvm install && nvm use` picks it up from `.nvmrc`)
- A MongoDB database: a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or MongoDB running locally

### 1. Server

```bash
cd server
cp .env.example .env      # then set MONGODB_URI and JWT_SECRET
npm install
npm run seed              # adds the demo university
npm run dev               # http://localhost:4000/api/health
```

### 2. Client

```bash
cd client
npm install
npm run dev               # http://localhost:5173
```

In development, Vite forwards every `/api` request to `http://localhost:4000`, so the client and API share one origin.

### Environment variables (server)

| Variable              | Required | Default                 | Description                                                                                         |
| --------------------- | -------- | ----------------------- | --------------------------------------------------------------------------------------------------- |
| `MONGODB_URI`         | yes      |                         | MongoDB connection string, including the database name                                              |
| `JWT_SECRET`          | yes      |                         | Random string of at least 32 characters that signs sessions                                         |
| `JWT_EXPIRES_IN_DAYS` | no       | `7`                     | How long a login lasts                                                                              |
| `APP_URL`             | no       | `http://localhost:5173` | Client URL, used in password reset links                                                            |
| `UPLOAD_DIR`          | no       | `uploads`               | Where uploaded images (ESNcards, listing photos) are stored                                         |
| `TRUST_PROXY`         | no       | `0`                     | Number of proxies in front of the API (`2` behind Vercel + Render)                                  |
| `PORT`                | no       | `4000`                  | Port the API listens on                                                                             |
| `NODE_ENV`            | no       | `development`           | `development`, `test` or `production`                                                               |
| `STRIPE_SECRET_KEY`   | no       |                         | Stripe test-mode secret key. Without it, payments are held and released by a simulated flow instead |

Generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`.

The server checks these at startup and stops with a clear message if one is missing or invalid.

### Scripts

| Where  | Script                            | What it does                       |
| ------ | --------------------------------- | ---------------------------------- |
| both   | `npm run dev`                     | start in watch mode                |
| both   | `npm run lint`                    | ESLint                             |
| both   | `npm run format`                  | Prettier (write)                   |
| server | `npm test`                        | API tests (in-memory MongoDB)      |
| server | `npm run seed`                    | create or update seed universities |
| server | `npm run create-admin -- <email>` | make an existing account admin     |
| client | `npm test`                        | component tests                    |
| client | `npm run build`                   | production build into `dist/`      |

The first `npm test` downloads a MongoDB binary for the in-memory test database (about 100 MB, cached afterwards).

## Accounts and verification

- New accounts are in **browse-only mode**: they can look around, but not post, message or reserve.
- Students verify with a **university email** (6-digit code, valid 10 minutes, 3 tries, new code after 60 s; the email's domain must belong to their university, subdomains included) or an **ESNcard** photo that an admin reviews.
- Emails are not sent yet: codes and reset links are **printed in the server console** (in the Render logs in production).
- To review ESNcards, make yourself admin with `npm run create-admin -- you@example.com`, then open Profile → ESNcard reviews.
- ESNcard photos are deleted as soon as they are approved or rejected. Until cloud storage is added, Render's free plan loses uploaded files when the server restarts.

## Listings

- Four types: **sell** (price), **rent out** (price per day, dates, optional deposit), **sublet** (rent per month, dates, room details) and **give away** (free).
- Every listing needs at least one photo, a title, a category, a condition and a pickup spot from the seller's campus. The API lists exactly what is missing.
- Listings start as **drafts** saved on the server. "Add another item" lets a student prepare several and publish them together.
- Money is stored in whole cents. The 2% service fee is paid by the buyer and shown to the seller before publishing.
- Only verified students can create listings. Listings and their photos are visible only to signed-in users.
- Photos are stored in `UPLOAD_DIR/listings` for now (up to 8 per listing, 5 MB each). Cloud storage comes with deployment.

## Browsing

- `GET /api/listings` returns live listings of the student's university, with the distance from their campus (MongoDB `$geoNear`). Filters: search words, type, category, maximum price (free items always included), maximum distance. Sort: newest, closest or lowest price. 20 per page.
- Students can save a search when nothing matches (`/api/saved-searches`). Sending the notification comes later, together with email.
- The map (Leaflet + OpenStreetMap) shows listings at their **pickup spot**, never at anyone's home. It is loaded only when the Map page opens.

## Buying, renting and rooms

- **Buying (sell and give-away listings)**: the buyer picks a pickup time and the price plus a 2% fee is held by the app (Stripe test mode if `STRIPE_SECRET_KEY` is set, otherwise a simulated hold — no card data stored either way). The seller has 24 hours to confirm, which generates a 4-digit pickup code. Either side confirms the pickup with the code; the buyer can cancel free until 2 hours before, and a no-show on either side is handled (refund, or a warning on the seller's account).
- **Rooms and rentals (sublet and rent-out listings)**: the student requests dates, the owner has 24 hours to accept or decline, and accepted dates block the same range for everyone else. Once accepted, the student pays the first month's rent plus the fee (released to the owner) and a deposit (held separately). At move-out, the owner marks it clean (full deposit returned) or keeps part of it with a note.
- Both flows live under **Profile → My reservations / My room requests**.

## Languages

The app follows the browser's language and falls back to English. Logged-in users can pick a language on their profile; it is saved to their account.

To add a language, add `client/src/i18n/locales/<code>.json` (copy `en.json` and translate the values), import it in `client/src/i18n/index.js` and add it to `client/src/i18n/languages.js`.

## Run your own instance

### Add a university

Add an entry to `server/seed/universities.json` and run `npm run seed`. No code changes are needed.

```json
{
  "slug": "university-of-example",
  "name": "University of Example",
  "country": "IT",
  "city": "Example City",
  "emailDomains": ["example.it"],
  "campuses": [
    {
      "name": "Main campus",
      "location": { "type": "Point", "coordinates": [15.55, 38.19] },
      "pickupSpots": [
        {
          "name": "Library entrance",
          "location": { "type": "Point", "coordinates": [15.551, 38.191] }
        }
      ]
    }
  ]
}
```

- `slug` identifies the university. Running the seed again updates the existing entry instead of creating a duplicate.
- `emailDomains` are the domains accepted for email verification.
- Coordinates are `[longitude, latitude]` (GeoJSON order).
- Campuses and pickup spots are matched by `name` when you re-seed, so their IDs stay the same. Renaming one creates a new entry.

To seed a production database, run the seed locally with the production `MONGODB_URI`:

```bash
MONGODB_URI="<production connection string>" npm run seed
```

## Deployment

The client runs on Vercel and the API on Render. Vercel forwards `/api/*` to Render (see `client/vercel.json`), so the browser only talks to one site and login cookies stay first-party.

1. **MongoDB Atlas**: create a free cluster, a database user and a network access rule for `0.0.0.0/0` (Render has no fixed IPs on the free plan). Copy the connection string and add the database name, for example `.../student-market?retryWrites=true&w=majority`.
2. **Render (API)**: New → Blueprint → pick this repo. Render reads `render.yaml`, generates `JWT_SECRET` and asks for `MONGODB_URI` and `APP_URL` (your Vercel URL). Check `https://<service>.onrender.com/api/health`.
3. **Vercel (client)**: New Project → import this repo → Root Directory `client` (Vite is detected). If your Render URL differs from `student-market-api.onrender.com`, update it in `client/vercel.json`.
4. Open the Vercel URL: the home page should show "API ok, database connected".

The free Render plan sleeps after about 15 minutes without traffic, so the first request after that takes up to a minute.

## Roadmap

1. Foundation ✓
2. Accounts and verification ✓
3. Listings ✓
4. Browsing and map ✓
5. Buying safely (reservations, payments, pickup outcomes) ✓
6. Messaging
7. Renting and subletting ✓
8. Ratings, reports and support
9. Polish and launch
