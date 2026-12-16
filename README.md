# Paris Bathroom & Kitchen Solutions

Next.js storefront and staff dashboard for Paris Bathroom & Kitchen Solutions. Developed by RichdadX Tech Services.

## Local development

Use Node.js 22.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Set `BACKEND_INTERNAL_URL` in `.env.local` to the Django API origin. The default is `http://127.0.0.1:8000`. The development storefront can show demo content when the API is unavailable. Checkout, contact enquiries, and staff sign-in require a running backend.

## Verification and build

```sh
npm run typecheck
npm run build
```

For Playwright, start the frontend and a seeded test backend, then set `E2E_REUSE_SERVERS=1`, `E2E_BASE_URL`, and `E2E_BACKEND_URL`. Set `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` for the test staff account before running `npm run test:e2e`. The suite requires Google Chrome.
