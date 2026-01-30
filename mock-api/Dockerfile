FROM node:18-alpine

# Instalar curl (para healthcheck) y json-server
RUN apk add --no-cache curl \
    && npm install -g json-server

# Copiar datos
COPY products.json routes.json /data/

# Exponer puerto
EXPOSE 3001

# Comando de arranque
CMD ["json-server", "--host", "0.0.0.0", "--watch", "/data/products.json", "--routes", "/data/routes.json", "--port", "3001"]
