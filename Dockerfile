# One deployable service: React UI + FastAPI + private server configuration.
FROM node:22-alpine AS frontend
WORKDIR /web
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/index.html frontend/vite.config.js ./
COPY frontend/src ./src
COPY frontend/public ./public
RUN npm run build

FROM python:3.11-slim
WORKDIR /app
COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt && useradd --create-home agrinova && mkdir -p /data/storage && chown -R agrinova:agrinova /data /app
COPY --chown=agrinova:agrinova backend/main.py backend/migrate_optional_sensors.py ./
COPY --from=frontend --chown=agrinova:agrinova /web/dist ./web
ENV FRONTEND_DIST=/app/web UPLOAD_DIR=/data/storage DATABASE_URL=sqlite:////data/agrinova.db
COPY scripts/docker-entrypoint.sh /app/entrypoint.sh
EXPOSE 8000
CMD ["sh", "/app/entrypoint.sh"]
