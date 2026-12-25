# Stage 1: build the static files
FROM node:24-slim AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Relative by default: nginx forwards /api to the backend, so the same image
# works on any host without rebuilding.
ARG VITE_API_BASE_URL=/api/v1/
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

# Stage 2: serve them with nginx as a non-root user
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 8080
