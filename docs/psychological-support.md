# Psychological Support Dashboard

The professional dashboard is available at `/professional/dashboard`.

For local development, start the frontend and API in separate terminals:

```bash
pnpm dev
pnpm --filter backend dev
```

The frontend runs on port 3001 and the Express API runs on port 5000. The
dashboard's API indicator checks only
`GET /api/psychological-support/health`; it does not load or store counseling
records.

The dashboard currently uses fictional demonstration data. Counseling requests,
appointments, conversations, sessions, follow-ups, clinical notes, professional
verification, authentication, and PostgreSQL-backed psychological-support
records are not implemented. Do not enter real student or clinical information.
