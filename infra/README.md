# Infraestructura simulada — Gestión de Productos

Este paquete levanta una infraestructura mínima para la evaluación de **Frontend Senior en React** sobre el caso de uso **Gestión de Productos** .

- Se enfoca en levantar el entorno con Docker.
- Explica servicios, estructura de carpetas, variables de entorno y pruebas rápidas.
- Es la guía para que el candidato pueda correr el backend simulado sin modificar nada.

## Servicios (Docker Compose)

- **mock-api (JSON Server)** — expone `http://localhost:3010` en el host. Endpoints esperados por el frontend:

  - `GET /api/products`
  - `POST /api/products`
  - `GET /api/products/:id`
  - `PUT /api/products/:id`
  - `DELETE /api/products/:id`
  - `GET /sp-active-products` (simula stored procedure → reescribe a `/products?state=true`)
- **sse-server (Node 18 Alpine)** — expone `http://localhost:3002` con stream en `GET /events`.
- **frontend (Nginx)** — usa Dockerfile multi-stage para construir la SPA del postulante (perfil opcional `frontend`).

> **Importante** : dentro de contenedores **no use** `localhost` para llamar a otros servicios. Use los hostnames de Docker: `mock-api` y `sse-server`.

## Estructura del proyecto

```
Infra/
├── docker-compose.yml
├── .env.example
├── README.md
├── mock-api/
│   ├── products.json
│   └── routes.json
├── sse-server/
│   └── app.js
└── frontend/
    ├── Dockerfile
    └── nginx.conf
```

## Cómo levantar la infraestructura

### Opción A: solo mock-api + sse-server

```
docker compose --env-file .env.example up -d
```

Esto levanta:

- JSON Server en `http://localhost:3010/products`
- SSE en `http://localhost:3002/events`

### Opción B: infraestructura completa incluyendo la SPA

1. Copie su código React (Vite recomendado) dentro de `Infra/frontend/` de modo que el `package.json` quede allí.
2. Cree un archivo `.env` en `Infra/` (puede basarse en `.env.example`).
3. Ejecute con el perfil `frontend`:

```
docker compose --env-file .env --profile frontend up -d --build
```

La SPA quedará expuesta en `http://localhost:8080`.

### Variables de entorno (obligatorias para el build del frontend)

- Se entrega un archivo `.env.example` con las variables requeridas.
- El candidato debe copiarlo y renombrarlo como `.env` en la carpeta `Infra/`.
- Los valores dependen de dónde se ejecute la SPA:

  **Desde contenedor (Docker):**

  - `VITE_API_URL` → `http://mock-api:3001`
  - `VITE_SSE_URL` → `http://sse-server:3002/events`

  **Desde host (navegador local):**

  - `VITE_API_URL` → `http://localhost:3010`
  - `VITE_SSE_URL` → `http://localhost:3002/events`

> **Nota**: El contenedor `frontend` se expone en `http://localhost:8080` para acceder a la SPA desde el navegador.

## Rutas y consistencia

El caso de uso es **Gestión de Productos** y los endpoints son **EXACTAMENTE** como:

```
GET    /api/products
POST   /api/products
GET    /api/products/:id
PUT    /api/products/:id
DELETE /api/products/:id
GET    /sp-active-products
```

Estas rutas ya están resueltas por `routes.json` para JSON Server. **No modifique** la infraestructura.

## Notas para el consumo de SSE

- Conéctese a `{VITE_SSE_URL}` (por defecto `http://sse-server:3002/events`).
- Implemente reconexión automática (por ejemplo, backoff exponencial hasta 30s) y cierre ordenado.
- Cada evento tiene forma:

  ```
  {"type":"product-updated","at":"ISO"}
  ```

  → Puede utilizarse para invalidar caché/refetch en la UI.

## Pruebas rápidas

### Desde host

```
curl http://127.0.0.1:3010/products
curl http://127.0.0.1:3002/health
curl http://127.0.0.1:3002/events   # prueba del stream SSE
```

### Desde contenedor frontend

```
docker exec -it frontend curl -f http://mock-api:3001/products
docker exec -it frontend curl -f http://sse-server:3002/health
docker exec -it frontend curl -f http://sse-server:3002/events   # prueba del stream SSE desde contenedor
```

    **Nota**: El endpoint `/events` devuelve datos en formato **text/event-stream**.
    Al ejecutar el `curl`, se verá un flujo continuo de eventos en la consola.
    Ejemplo de salida esperada: 
    data: {"type":"product-updated","at":"2026-01-30T00:05:00.000Z"}

## Comandos útiles

```
docker compose ps
docker compose logs -f mock-api
docker compose logs -f sse-server
docker compose --profile frontend logs -f frontend
docker compose down -v
docker compose stop
docker compose start
```
