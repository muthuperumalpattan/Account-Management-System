# Deploy AMS to Netlify (Frontend + API together)

This app runs as **one Netlify site**:
- **Frontend** → static files from `dist`
- **API** → Express app as a Netlify Function at `/api/*`

Your Neon/Postgres database stays external (same as now).

---

## 1. Push code to GitHub

Make sure your project is in a GitHub repository.

---

## 2. Create the Netlify site

1. Go to [https://app.netlify.com](https://app.netlify.com)
2. Click **Add new site** → **Import an existing project**
3. Connect **GitHub** and select this repository
4. Netlify should auto-detect settings from `netlify.toml`:
   - **Build command:** `npm run build:netlify`
   - **Publish directory:** `dist`
   - **Functions directory:** `netlify/functions`

---

## 3. Set environment variables

In Netlify: **Site configuration → Environment variables → Add a variable**

| Variable | Value |
|----------|--------|
| `DATABASE_URL` | Your Postgres connection string (Neon, etc.) |
| `JWT_SECRET` | A long random secret string |
| `NODE_VERSION` | `20` (optional — already in `netlify.toml`) |

**Important:** Do **not** set `VITE_API_URL` on Netlify.  
The frontend will use `/api` on the same domain automatically.

Remove or comment out `VITE_API_URL` in your local `.env` when testing production-style builds.

---

## 4. Deploy

Click **Deploy site** (or push to your main branch).

After deploy, your app will be at:

- App: `https://your-site-name.netlify.app`
- API: `https://your-site-name.netlify.app/api/...`

Example login: `POST https://your-site-name.netlify.app/api/login`

---

## 5. Run database migrations (first time)

If the database is new, run locally (with `DATABASE_URL` set):

```bash
npx prisma db push
npm run seed
```

Or use your existing seed script in `server/seed.js`.

---

## Local development (unchanged)

```bash
npm run dev
```

- Frontend: http://localhost:3000  
- API: http://localhost:5000/api  
- Vite proxies `/api` to the local server

---

## Optional: deploy with Netlify CLI

```bash
npm install -g netlify-cli
netlify login
netlify init
netlify env:set DATABASE_URL "your-connection-string"
netlify env:set JWT_SECRET "your-secret"
netlify deploy --prod
```

---

## Notes

- **Render API is no longer needed** — you can stop/delete the Render service after Netlify works.
- **File uploads** are limited by Netlify Functions (~6MB request size). Large attachments may fail on the free plan.
- **Cold starts:** the API may take 1–3 seconds on the first request after idle time.
- **Mobile app (Capacitor):** update the app to use your Netlify URL + `/api` if you build the Android APK.
