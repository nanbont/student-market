# Student Market

A mobile-first marketplace where verified students buy, sell, rent, sublet and give away things near their campus. Only verified students can post, message or reserve, payments are held by the app until the exchange happens, and every failure case has a clear outcome.

Student Market works for any university. Universities, campuses and safe pickup spots are data, not code. The repo ships with the University of Rijeka (Campus Trsat) as demo data, because that is where the idea and the user research came from.

## Live

- Client: _coming with the first deployment_
- API health: _coming with the first deployment_

## Stack

| Part     | Tech                                                   |
| -------- | ------------------------------------------------------ |
| Client   | React 19, Vite, React Router, CSS Modules + CSS tokens |
| Server   | Node.js 22, Express 5 (ESM), Zod, Mongoose             |
| Database | MongoDB (Atlas in production)                          |
| Tests    | Vitest, Supertest, mongodb-memory-server               |
| Hosting  | Vercel (client), Render (API), MongoDB Atlas           |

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
cp .env.example .env      # then set MONGODB_URI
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

| Variable      | Required | Default       | Description                                            |
| ------------- | -------- | ------------- | ------------------------------------------------------ |
| `MONGODB_URI` | yes      |               | MongoDB connection string, including the database name |
| `PORT`        | no       | `4000`        | Port the API listens on                                |
| `NODE_ENV`    | no       | `development` | `development`, `test` or `production`                  |

The server checks these at startup and stops with a clear message if one is missing or invalid.

### Scripts

| Where  | Script           | What it does                       |
| ------ | ---------------- | ---------------------------------- |
| both   | `npm run dev`    | start in watch mode                |
| both   | `npm run lint`   | ESLint                             |
| both   | `npm run format` | Prettier (write)                   |
| server | `npm test`       | API tests (in-memory MongoDB)      |
| server | `npm run seed`   | create or update seed universities |
| client | `npm run build`  | production build into `dist/`      |

The first `npm test` downloads a MongoDB binary for the in-memory test database (about 100 MB, cached afterwards).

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
2. **Render (API)**: New → Blueprint → pick this repo. Render reads `render.yaml` and asks for `MONGODB_URI`. Check `https://<service>.onrender.com/api/health`.
3. **Vercel (client)**: New Project → import this repo → Root Directory `client` (Vite is detected). If your Render URL differs from `student-market-api.onrender.com`, update it in `client/vercel.json`.
4. Open the Vercel URL: the home page should show "API ok, database connected".

The free Render plan sleeps after about 15 minutes without traffic, so the first request after that takes up to a minute.

## Roadmap

1. Foundation ✓
2. Accounts and verification
3. Listings
4. Browsing and map
5. Buying safely (reservations, payments, pickup outcomes)
6. Messaging
7. Renting and subletting
8. Ratings, reports and support
9. Polish and launch
