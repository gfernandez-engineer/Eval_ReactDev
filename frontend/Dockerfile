# ---------- Build stage ----------
FROM node:20-alpine AS builder
WORKDIR /app

# Copiar primero dependencias para aprovechar cache
COPY package*.json ./

# Build args para inyectar variables Vite
ARG VITE_API_URL
ARG VITE_SSE_URL
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_SSE_URL=${VITE_SSE_URL}

# Instalar dependencias
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# Copiar el resto del código fuente
COPY . .

# Compilar la aplicación
RUN npm run build

# ---------- Run stage (Nginx) ----------
FROM nginx:alpine

# Copiar artefactos compilados
COPY --from=builder /app/dist /usr/share/nginx/html

# Configuración de Nginx para SPA (fallback al index.html)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
