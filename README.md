# RentEase

## Deployment

The live application uses the Express API at the repository root and the React app in `Frontend/`. Use Node.js 24.x.

| Service | Root directory | Build | Start or output |
| --- | --- | --- | --- |
| Render Web Service | Repository root (leave blank) | `npm ci --omit=dev` | `npm start` |
| Existing Vercel project (Vite) | `Frontend` | `npm run build` | `dist` |

Set `MONGODB_URI` and `SESSION_SECRET` on Render. Use the existing Atlas application database and a stable secret across restarts. Allow the Render service's outbound IP ranges in Atlas. Render supplies `PORT` and sets `NODE_ENV` for production. Use `/api/health` as the health check path.

Once Render supplies the service's HTTPS origin, add an external rewrite at the top of `Frontend/vercel.json`. Its source is `/api/:path*` and its destination is the actual Render origin followed by `/api/:path*`. Keep the React Router fallback last. Until this rule is added, the Vercel frontend cannot reach the API.

For local development, the API reads the root `.env` when present and defaults to port 5000. Run `npm start` at the repository root and `npm run dev` in `Frontend/` after installing each directory's locked dependencies with `npm ci`. Vite proxies `/api` to the local server.

## Earlier React frontend checkpoint (`client/`)

The first development build supports searching fictional properties, filtering and sorting results, opening a property and returning to the same search. It runs locally without API credentials.

Use Node.js 22.12 or newer. In a terminal at the repository root, run:

```sh
cd client
npm ci
npm run dev
```

Open the local URL printed by Vite. To test the first flow, enter NUST, search, open the shared room, and use Back to listings. The filter should still say NUST.

```sh
npm test
npm run build
npm run preview
```

The current routes are /, /listings and /listings/:id. The sample catalogue lives under client/public. The visual treatment uses the PDF palette while Figma verification is pending. The ten finished screens, Express services and MongoDB persistence remain later milestones.

See the [screen interaction map, booking policy and architecture](docs/frontend-and-booking.md).
