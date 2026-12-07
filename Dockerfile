FROM node:24-bookworm-slim AS frontend-build
WORKDIR /build/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
ENV VITE_API_BASE_URL=/
RUN npm run build

FROM python:3.13-slim-bookworm
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY requirements.txt ./
RUN python -m pip install --no-cache-dir -r requirements.txt

COPY jobfeed/ ./jobfeed/
COPY data/jobs.json ./data/jobs.json
COPY --from=frontend-build /build/frontend/dist ./frontend/dist

USER 10001:10001
EXPOSE 8000
CMD ["sh", "-c", "exec python -m uvicorn jobfeed.api:app --host 0.0.0.0 --port \"${PORT:-8000}\""]
