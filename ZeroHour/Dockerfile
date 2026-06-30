# Stage 1: Build front-end static files and server bundle
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install all dependencies for build step
RUN npm ci

COPY . .

# Run compilation (vite build && esbuild server.ts)
RUN npm run build

# Stage 2: Production runtime image
FROM node:20-alpine

WORKDIR /usr/src/app

COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install production dependencies only
RUN npm ci --omit=dev

# Copy compiled assets from builder
COPY --from=builder /usr/src/app/backend/dist ./backend/dist
COPY --from=builder /usr/src/app/frontend/dist ./frontend/dist

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["npm", "start"]
