# Backend Node.js

Aplicacion web backend construida con Node.js puro, pensada para ejecutarse de forma local sin librerias innecesarias.

## Requisitos

- Node.js 18 o superior

## Instalacion

```bash
npm install
```

## Ejecucion

Modo normal:

```bash
npm start
```

Modo desarrollo con recarga por cambios:

```bash
npm run dev
```

La aplicacion inicia por defecto en:

```text
http://localhost:3000
```

Puedes cambiar el puerto con la variable de entorno `PORT`.

## Endpoints disponibles

### Base
- `GET /`
- `GET /api/health`
- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/recover-password`
- `GET /api/users`
- `POST /api/users`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`

## Integracion con el frontend

El backend expone CORS abierto para desarrollo local, por lo que puede ser consumido desde Vite en `http://localhost:5173`.

Usuarios semilla para probar el flujo:

- `ana@empresa.com` / `123456`
- `luis@empresa.com` / `123456`

### Autenticacion
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`

### Usuarios (CRUD)
- `GET /api/users`
- `GET /api/users/:id`
- `POST /api/users`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`

### Documentacion para frontend
- `GET /api/docs/openapi.json`

Este endpoint entrega la especificacion OpenAPI 3.0.3 para facilitar la integracion con frontend.

## Ejemplos de consumo

Registro:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ana","email":"ana@example.com","password":"Password123"}'
```

Login:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@example.com","password":"Password123"}'
```

## Pruebas

```bash
npm test
```
