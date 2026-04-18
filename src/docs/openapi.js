const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "PracticaFinalCodexBackend API",
    version: "1.0.0",
    description:
      "API para autenticacion (registro, login, recuperacion) y gestion CRUD de usuarios."
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Servidor local"
    }
  ],
  paths: {
    "/api/auth/register": {
      post: {
        summary: "Registrar usuario",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                name: "Ana Perez",
                fullName: "Ana Perez",
                email: "ana@example.com",
                password: "Password123"
              }
            }
          }
        },
        responses: {
          201: { description: "Usuario creado" },
          400: { description: "Datos invalidos" },
          409: { description: "Correo duplicado" }
        }
      }
    },
    "/api/auth/login": {
      post: {
        summary: "Iniciar sesion",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                email: "ana@example.com",
                password: "Password123"
              }
            }
          }
        },
        responses: {
          200: { description: "Login correcto" },
          401: { description: "Credenciales invalidas" }
        }
      }
    },
    "/api/auth/forgot-password": {
      post: {
        summary: "Solicitar recuperacion",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                email: "ana@example.com"
              }
            }
          }
        },
        responses: {
          200: { description: "Solicitud procesada" },
          400: { description: "Correo invalido" }
        }
      }
    },
    "/api/auth/recover-password": {
      post: {
        summary: "Alias de recuperacion para el frontend",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                email: "ana@example.com"
              }
            }
          }
        },
        responses: {
          200: { description: "Solicitud procesada" },
          400: { description: "Correo invalido" }
        }
      }
    },
    "/api/users": {
      get: {
        summary: "Listar usuarios",
        responses: {
          200: { description: "Listado de usuarios" }
        }
      },
      post: {
        summary: "Crear usuario",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                name: "Luis Gomez",
                fullName: "Luis Gomez",
                email: "luis@example.com",
                role: "Viewer"
              }
            }
          }
        },
        responses: {
          201: { description: "Usuario creado" },
          400: { description: "Datos invalidos" },
          409: { description: "Correo duplicado" }
        }
      }
    },
    "/api/users/{id}": {
      get: {
        summary: "Obtener usuario por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Usuario encontrado" },
          404: { description: "No encontrado" }
        }
      },
      put: {
        summary: "Actualizar usuario",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                name: "Luis Gomez Actualizado",
                fullName: "Luis Gomez Actualizado",
                email: "luis.actualizado@example.com",
                role: "Admin",
                password: "Password456"
              }
            }
          }
        },
        responses: {
          200: { description: "Usuario actualizado" },
          404: { description: "No encontrado" }
        }
      },
      delete: {
        summary: "Eliminar usuario",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Usuario eliminado" },
          404: { description: "No encontrado" }
        }
      }
    }
  }
};

module.exports = {
  openApiDocument
};
