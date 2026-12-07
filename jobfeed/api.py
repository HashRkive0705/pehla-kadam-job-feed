"""HTTP interface for the bundled job feed."""

from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from .feed import load, search

app = FastAPI(title="Beep Job Feed")
project_root = Path(__file__).resolve().parents[1]
jobs = load(project_root / "data" / "jobs.json")


@app.get("/jobs")
def get_jobs(city: str | None = None, q: str | None = None, fresher_only: bool = True):
    """List matching jobs newest first. Set fresher_only=false for all levels."""
    return search(jobs, city=city, role_contains=q, fresher_only=fresher_only)


# Register the root mount last so the API and Swagger routes take priority.
frontend_dist = project_root / "frontend" / "dist"
if (frontend_dist / "index.html").is_file():
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")
