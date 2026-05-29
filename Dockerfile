# Stage 1: Build the React Application
FROM node:22-alpine AS build
WORKDIR /app

# Kopiere die package.json und installiere Abhängigkeiten (mit --legacy-peer-deps)
COPY package.json package-lock.json* ./
RUN npm install --legacy-peer-deps

# Kopiere den Quellcode und baue die App für Produktion
COPY . .
RUN npm run build

# Stage 2: Serve the application with Nginx
FROM nginx:alpine

# Lösche die Standard-Nginx Website
RUN rm -rf /usr/share/nginx/html/*

# Kopiere unsere fertige React-App in den Nginx-Ordner
COPY --from=build /app/dist /usr/share/nginx/html

# Kopiere unsere Nginx-Konfiguration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exponiere Port 80
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
