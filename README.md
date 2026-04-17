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

Ejemplo en PowerShell:

```powershell
$env:PORT=4000
npm start
```

## Endpoints disponibles

- `GET /`
- `GET /api/health`

## Pruebas

```bash
npm test
```
