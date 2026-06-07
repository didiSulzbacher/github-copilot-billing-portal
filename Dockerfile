# Stage 1 — Build the React frontend
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2 — Production Node backend (serves built frontend + API)
FROM node:20-alpine
WORKDIR /app
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev
COPY backend/ ./backend/
# Copy compiled frontend assets into the location Express expects
COPY --from=frontend-build /app/frontend/dist ./frontend/dist

RUN addgroup -g 1000 appuser && adduser -D -u 1000 -G appuser appuser
USER appuser

EXPOSE 3001
ENV NODE_ENV=production

CMD ["node", "backend/server.js"]
