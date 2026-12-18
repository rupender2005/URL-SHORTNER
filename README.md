# URL Shortener

A React and Express URL shortener with local recent links and redirect counts.

## Run locally

Use Node.js 20 or later and a local MongoDB instance.

```bash
cd server
npm ci
```

Set `MONGO_URI` in `server/.env` to your local MongoDB connection string. The server defaults to port 5000.

```bash
cd server
npm run dev
```

In a second terminal run

```bash
cd client
npm ci
npm run dev
```

The client defaults to `http://localhost:5000/api`. To use another deployment, set `VITE_API_URL` to its API base URL including `/api`.

## Checks

Run `npm test` in `server` for the route tests. The stats endpoint is `GET /api/stats/:code`.
