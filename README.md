# Beep Job Feed

Official submission for the Beep Engineering **Backend track**. The read-only FastAPI service uses 325 fictional job postings from [data/jobs.json](data/jobs.json). Pehla Kadam is an optional API demonstration.

## Install and run

Run these commands from the directory containing this README. The project was tested with Python 3.13.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn jobfeed.api:app --reload
```

On macOS or Linux, use `.venv/bin/python` in place of `.\.venv\Scripts\python.exe`.

## API

Open [Swagger UI](http://127.0.0.1:8000/docs) or request jobs directly.

```sh
curl "http://127.0.0.1:8000/jobs"
curl "http://127.0.0.1:8000/jobs?city=Pune&q=analyst"
curl "http://127.0.0.1:8000/jobs?city=BANGALORE&q=analyst&fresher_only=false"
```

Use `curl.exe` in Windows PowerShell if `curl` is an alias.

- `city` matches a whole city name, ignoring case and accepting aliases such as Bangalore for Bengaluru.
- `q` matches part of the job title, ignoring case.
- `fresher_only` defaults to `true` and includes internships and postings that accept zero or one year of experience. Set it to `false` to include all experience levels.

The response is a JSON array, sorted by `posted_on` newest first. Search keeps the newest matching post per company, title and normalized city. When dates tie, the earlier input row wins. No matches returns `[]`.

## Tests

```powershell
.\.venv\Scripts\python.exe -m pytest -q
```

## Optional frontend demo

Pehla Kadam is a separate React, TypeScript, Vite, Tailwind CSS and Lucide demo. The official submission is the backend track. The demo shows fictional listings from the running API.

Start FastAPI with the backend command above and leave it running. In a second terminal, from the project directory:

```powershell
cd frontend
npm ci
npm run dev
```

Open [Pehla Kadam](http://127.0.0.1:5173/). Start with Node.js 20.19+ or 22.12+. The frontend defaults to requesting `/api/jobs` on the same origin. Vite forwards it to `http://127.0.0.1:8000/jobs`, so local use needs no backend CORS changes. Copy `frontend/.env.example` to `frontend/.env.local` if you want to override `VITE_API_BASE_URL` or `API_PROXY_TARGET`. An absolute browser-facing API URL requires CORS on that API origin.

From `frontend/`, run `npm run build` to type-check and build. With FastAPI still running, run `npm run preview` and open the [production build preview](http://127.0.0.1:4173/). Both Vite servers support the local proxy. Serving the built files elsewhere requires routing the API prefix to FastAPI or configuring a CORS-enabled API URL before building.

## Combined production application

Docker builds the React assets and copies them into the Python image. FastAPI serves the demo at `/` and keeps the existing `/jobs`, `/docs`, and `/openapi.json` routes. Production requests go directly to `/jobs` on the same origin.

```sh
docker build -t pehla-kadam-job-feed .
docker run --rm -p 127.0.0.1:8000:8000 pehla-kadam-job-feed
```

Open [Pehla Kadam](http://127.0.0.1:8000/) and try [the Pune analyst query](http://127.0.0.1:8000/jobs?city=Pune&q=analyst).

To check the combined build without Docker, first install the Python dependencies as above. Then run the following from the project root in PowerShell:

```powershell
cd frontend
npm ci
$env:VITE_API_BASE_URL = "/"
npm run build
Remove-Item Env:VITE_API_BASE_URL
cd ..
.\.venv\Scripts\python.exe -m uvicorn jobfeed.api:app --port 8000
```

Use an unused port if another local server is running. The same-origin build is served by FastAPI. For the separate Vite preview workflow above, rebuild with the default API base.

## Deploy on Render Free

1. In Render, select **New → Web Service**, connect GitHub, and select `pehla-kadam-job-feed`.
2. Select branch `main`, runtime **Docker**, and instance type **Free**. Leave the root directory at the repository root and set the Dockerfile path to `./Dockerfile`.
3. Under **Advanced**, set the health check path to `/openapi.json`. Use the Dockerfile's default command. It reads Render's `PORT` and binds to `0.0.0.0`. No secrets or database are required.
4. Select **Deploy Web Service**. Once Render reports a live deploy, open the assigned URL and check `/`, `/jobs`, `/jobs?city=Pune&q=analyst`, `/docs`, and `/openapi.json`.

Render Free may take time to wake after inactivity. [Render Docker guide](https://render.com/docs/docker) · [Render Free limits](https://render.com/docs/free)

## Deploy on Vercel

Import the existing GitHub repository into one Vercel project. Select `main` as the production branch and use these settings.

| Setting | Value |
| --- | --- |
| Root Directory | Repository root (`.`) |
| Framework Preset | FastAPI |
| Build Command | `npm ci --prefix frontend && VITE_API_BASE_URL=/ npm run build --prefix frontend` (from `vercel.json`) |
| Install Command | Framework default |
| Output Directory | Framework default. Leave the override off. |
| Environment variables | None. The build command sets `VITE_API_BASE_URL=/`. |

Vite writes to `frontend/dist`. Leave the Vercel output override off so its FastAPI builder can deploy the Python function and handle the existing static mount. The root `app.py` exports the existing application, `.python-version` selects Python 3.13, and `vercel.json` explicitly includes `data/jobs.json` in the function.

After Vercel reports a deployment, open its assigned URL. Check the homepage, `/jobs`, `/jobs?city=Pune&q=analyst`, `/docs`, and `/openapi.json`. In the browser's Network tab, confirm the homepage requests `/jobs` on the same origin. [FastAPI on Vercel](https://vercel.com/docs/frameworks/backend/fastapi)
