# ---------- Etapa 1: compilar o Angular ----------
FROM node:24-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build -- --configuration development

# ---------- Etapa 2: servir com nginx ----------
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontEnd-barbearia/browser /usr/share/nginx/html

EXPOSE 80