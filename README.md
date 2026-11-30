# gift

Send a digital gift — a note, photo, voice message, link, or little puzzle — wrapped in a box the other person opens.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without storage env vars, gifts stay in memory and disappear when the server stops.

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

## Environment variables

Names only. Set both in production (Vercel project settings, or an Upstash Redis REST database from the Vercel Marketplace — the same two variables).

- `KV_REST_API_URL`
- `KV_REST_API_TOKEN`

If either is missing on Vercel, gift pages show a storage error instead of saving or loading gifts. Local `next dev` and `next start` keep using memory.

## Routes

- `/` home
- `/create` wrap a gift
- `/gift/[id]` open a gift
- `/blog` what this is
- `/changelog`
