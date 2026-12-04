# CAREERAI Deployment & Production Guide

## Recommended Architecture
- **Frontend**: Vercel (`client/` built with `vite build`)
- **Backend**: Render / Railway / Fly.io (`server/` built with `tsc` -> `dist/index.js`) — needed because Express + Socket.IO run as a persistent Node.js server.
- **Database**: MongoDB Atlas (M0 free tier or dedicated cluster)
- **Code Execution Sandbox**: Self-hosted Piston instance or Piston public API (`PISTON_API_URL`)

---

## Step 1: Deploy Database (MongoDB Atlas)
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (`0.0.0.0/0` for Render/cloud hosting).
3. Copy your connection string (`MONGODB_URI`).

---

## Step 2: Deploy Backend (Render)
1. Push your `d:\careerai` repository to GitHub.
2. On [Render](https://render.com), create a **New Web Service** from your GitHub repo:
   - **Root Directory**: `server`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
3. Add Environment Variables on Render:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `CLIENT_URL=https://your-app.vercel.app`
   - `MONGODB_URI=<your-mongodb-atlas-uri>`
   - `JWT_ACCESS_SECRET=<64-char-random-string>`
   - `JWT_REFRESH_SECRET=<64-char-random-string>`
   - `AI_PROVIDER=demo` (or `gemini` / `openai` / `groq` with `GEMINI_API_KEY` / `OPENAI_API_KEY` / `GROQ_API_KEY`)
   - `PISTON_API_URL=https://emkc.org/api/v2/piston/execute`
4. Seed the production database once from your local terminal (pointing `MONGODB_URI` to Atlas) or via Render Shell:
   ```bash
   npm run seed --workspace=server
   ```

---

## Step 3: Deploy Frontend (Vercel)
`client/vercel.json` is already configured with SPA rewrites so refreshing `/dashboard/*` routes works cleanly.

### Option A: Vercel Dashboard (Recommended)
1. Go to [Vercel](https://vercel.com) → **Add New Project** → import your GitHub repo.
2. Set **Root Directory** to `client`.
3. Framework Preset: **Vite** (`npm run build`, Output Directory: `dist`).
4. Add Environment Variable:
   - `VITE_API_URL=https://your-render-backend.onrender.com`
5. Click **Deploy**.
6. Update `CLIENT_URL` in Render to match your live Vercel URL (e.g., `https://careerai.vercel.app`) so CORS and Socket.IO allow requests from Vercel.

### Option B: Vercel CLI
```bash
npm i -g vercel
cd d:\careerai\client
vercel --prod
```
When prompted, set `VITE_API_URL` in the Vercel project settings and redeploy.
