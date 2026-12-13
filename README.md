# RentEase

## React frontend checkpoint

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
