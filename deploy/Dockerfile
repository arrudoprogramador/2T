FROM node:24-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
ENV DATA_DIR=/app/data
ENV UPLOADS_DIR=/app/uploads

COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev
COPY backend/src ./backend/src
COPY --from=frontend-build /app/frontend/dist ./frontend/dist

RUN mkdir -p /app/data /app/uploads
EXPOSE 3001
CMD ["node", "backend/src/server.js"]
