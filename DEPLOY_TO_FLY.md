# Deploying Tri-Trainer to Fly.io (lix.health)

You have a server on Fly.io with Ollama. We will deploy the full Tri-Trainer app (Backend + Frontend) to it.

## Prerequisites
- **Fly CLI** installed and logged in.
- **Node.js** installed locally.

## Step 1: Build the Frontend
We need to turn your React code into static HTML/JS/CSS files.
1. Open a terminal in the main `tri-trainer` folder.
2. Run:
   ```bash
   npm run build
   ```
   This creates a `dist` folder.

## Step 2: Prepare the Backend
We need to copy the frontend build into the backend server folder so it can serve it.
1. Create a folder named `public` inside `tri-trainer/server/`.
2. Copy **ALL** contents from `tri-trainer/dist/` into `tri-trainer/server/public/`.

## Step 3: Configure Fly.io
1. Navigate to the server folder: `cd server`
2. Initialize the app (if you haven't already linked it to your existing Fly app):
   ```bash
   fly launch
   ```
   - **Choose the existing app** (lix.health or whatever it's named in Fly).
   - **Do not** set up a Postgres/Redis database (unless you want to).
   - This creates a `fly.toml` file.

### Step 4: Configure Fly.io (Monolith Setup)
Since you want to **overwrite** the existing app but keep Ollama, we have built a "Monolith" Dockerfile that includes both.

1. Navigate to the server folder: `cd server`
2. Initialize (if not linked): `fly launch` (Select existing `lix.health` app).
3. **Set Secrets:**
   You no longer need `GARMIN_EMAIL` in secrets (users provide them). You just need keys.
   ```bash
   fly secrets set STRAVA_CLIENT_ID=... STRAVA_CLIENT_SECRET=... PUBLIC_URL=https://lix.health OLLAMA_URL=http://localhost:11434
   ```
   *Note: OLLAMA_URL is set to localhost because Ollama now runs INSIDE your container.*

### Step 5: Deploy
```bash
fly deploy
```

**What happens next?**
1. Fly builds the Docker image.
2. It pushes the large image to Fly.
3. When it starts:
   - **https://lix.health/** -> Shows your Original Landing Page (with "Launch App" button).
   - **https://lix.health/tri-trainer** -> Shows the App.
   - **Ollama** runs in the background for both.

**Warning:** The first startup might take a few minutes while it pulls the 4GB Llama 3 model. Be patient.

