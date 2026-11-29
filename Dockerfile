# syntax=docker/dockerfile:1

# --------------- Stage 1: build the static site -----------
FROM docker.io/library/node:22-alpine AS build
WORKDIR /app

# Install dependencies first, in their own layey, so they're cached until package.json changes
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the source code and build the static site
COPY . .

# Vite reads VITE_* variables at BUILD time and breaks them into the JS bundle
ARG VITE_NASA_API_KEY=""
ENV VITE_NASA_API_KEY=$VITE_NASA_API_KEY
RUN npm run build

# --------------- Stage 2: serve the static site with nginx-----------
FROM docker.io/library/nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80

