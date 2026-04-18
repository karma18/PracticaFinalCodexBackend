const http = require("node:http");
const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../src/app");

const seedIds = {
  ana: "8eb04e2d-4604-4acd-a1ac-06dad0b063fa",
  luis: "8b6f3d04-b7d9-42c0-a2f6-38c349c5ae24"
};

async function createTestServer() {
  const app = createApp();
  const server = http.createServer((req, res) => app.handle(req, res));

  await new Promise((resolve) => {
    server.listen(0, resolve);
  });

  const address = server.address();

  return {
    url: `http://127.0.0.1:${address.port}`,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        });
      })
  };
}

test("GET / responde con informacion principal de la aplicacion", async () => {
  const server = await createTestServer();

  try {
    const response = await fetch(`${server.url}/`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.app, "PracticaFinalCodexBackend");
    assert.match(body.message, /Backend Node\.js/);
  } finally {
    await server.close();
  }
});

test("GET /api/docs/openapi.json devuelve documento OpenAPI", async () => {
  const server = await createTestServer();

  try {
    const response = await fetch(`${server.url}/api/docs/openapi.json`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.openapi, "3.0.3");
    assert.ok(body.paths["/api/auth/login"]);
  } finally {
    await server.close();
  }
});

test("flujo de registro, login y recuperacion funciona", async () => {
  const server = await createTestServer();

  try {
    const registerResponse = await fetch(`${server.url}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Ana Perez",
        email: "ana@test.com",
        password: "Password123"
      })
    });
    const registerBody = await registerResponse.json();

    assert.equal(registerResponse.status, 201);
    assert.equal(registerBody.user.email, "ana@test.com");

    const loginResponse = await fetch(`${server.url}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "ana@test.com",
        password: "Password123"
      })
    });
    const loginBody = await loginResponse.json();

    assert.equal(loginResponse.status, 200);
    assert.ok(loginBody.token);
    assert.equal(loginBody.user.name, "Ana Perez");
    assert.equal(loginBody.user.fullName, "Ana Perez");

    const forgotPasswordResponse = await fetch(`${server.url}/api/auth/recover-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "ana@test.com"
      })
    });
    const forgotPasswordBody = await forgotPasswordResponse.json();

    assert.equal(forgotPasswordResponse.status, 200);
    assert.ok(forgotPasswordBody.recovery.token);
  } finally {
    await server.close();
  }
});

test("registro devuelve 409 con correo duplicado", async () => {
  const server = await createTestServer();

  try {
    await fetch(`${server.url}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Luis",
        email: "luis@test.com",
        password: "Password123"
      })
    });

    const duplicateResponse = await fetch(`${server.url}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Luis",
        email: "luis@test.com",
        password: "Password123"
      })
    });
    const duplicateBody = await duplicateResponse.json();

    assert.equal(duplicateResponse.status, 409);
    assert.match(duplicateBody.message, /Ya existe un usuario/);
  } finally {
    await server.close();
  }
});

test("CRUD de usuarios cubre alta, consulta, actualizacion y baja", async () => {
  const server = await createTestServer();

  try {
    const createResponse = await fetch(`${server.url}/api/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Marta",
        role: "Viewer",
        email: "marta@test.com",
        password: "Password123"
      })
    });
    const createBody = await createResponse.json();
    const userId = createBody.data.id;

    assert.equal(createResponse.status, 201);

    const listResponse = await fetch(`${server.url}/api/users`);
    const listBody = await listResponse.json();

    assert.equal(listResponse.status, 200);
    assert.ok(listBody.total >= 1);

    const getResponse = await fetch(`${server.url}/api/users/${userId}`);
    const getBody = await getResponse.json();

    assert.equal(getResponse.status, 200);
    assert.equal(getBody.data.email, "marta@test.com");

    const updateResponse = await fetch(`${server.url}/api/users/${userId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Marta Actualizada",
        role: "Admin",
        email: "marta.actualizada@test.com",
        password: "Password999"
      })
    });
    const updateBody = await updateResponse.json();

    assert.equal(updateResponse.status, 200);
    assert.equal(updateBody.data.fullName, "Marta Actualizada");
    assert.equal(updateBody.data.role, "Admin");

    const deleteResponse = await fetch(`${server.url}/api/users/${userId}`, {
      method: "DELETE"
    });

    assert.equal(deleteResponse.status, 200);

    const getDeletedResponse = await fetch(`${server.url}/api/users/${userId}`);

    assert.equal(getDeletedResponse.status, 404);
  } finally {
    await server.close();
  }
});

test("POST /api/auth/login autentica un usuario existente", async () => {
  const server = await createTestServer();

  try {
    const response = await fetch(`${server.url}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: "ana@empresa.com",
        password: "123456"
      })
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.user.email, "ana@empresa.com");
    assert.equal(body.user.role, "Admin");
  } finally {
    await server.close();
  }
});

test("POST /api/auth/register registra un usuario nuevo", async () => {
  const server = await createTestServer();

  try {
    const response = await fetch(`${server.url}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        fullName: "Maria Perez",
        email: "maria@empresa.com",
        password: "654321"
      })
    });
    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.user.email, "maria@empresa.com");
    assert.equal(body.user.role, "Viewer");
  } finally {
    await server.close();
  }
});

test("GET /api/users lista los usuarios disponibles", async () => {
  const server = await createTestServer();

  try {
    const response = await fetch(`${server.url}/api/users`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.items.length, 2);
    assert.equal(body.items[0].email, "ana@empresa.com");
  } finally {
    await server.close();
  }
});

test("POST /api/users crea un usuario nuevo", async () => {
  const server = await createTestServer();

  try {
    const response = await fetch(`${server.url}/api/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        fullName: "Carlos Ruiz",
        email: "carlos@empresa.com",
        role: "Viewer"
      })
    });
    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.user.fullName, "Carlos Ruiz");
    assert.match(body.user.id, /^[a-f0-9-]{36}$/);
  } finally {
    await server.close();
  }
});

test("PUT /api/users/:id actualiza un usuario existente", async () => {
  const server = await createTestServer();

  try {
    const response = await fetch(`${server.url}/api/users/${seedIds.luis}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        fullName: "Luis Diaz Actualizado",
        email: "luis@empresa.com",
        role: "Admin"
      })
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.user.role, "Admin");
    assert.equal(body.user.fullName, "Luis Diaz Actualizado");
  } finally {
    await server.close();
  }
});

test("DELETE /api/users/:id elimina un usuario existente", async () => {
  const server = await createTestServer();

  try {
    const response = await fetch(`${server.url}/api/users/${seedIds.luis}`, {
      method: "DELETE"
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.match(body.message, /eliminado correctamente/i);
  } finally {
    await server.close();
  }
});

test("OPTIONS /api/users responde para preflight de CORS", async () => {
  const server = await createTestServer();

  try {
    const response = await fetch(`${server.url}/api/users`, {
      method: "OPTIONS"
    });

    assert.equal(response.status, 204);
    assert.equal(response.headers.get("access-control-allow-origin"), "*");
  } finally {
    await server.close();
  }
});

test("POST /api/health devuelve 405 cuando el metodo no esta permitido", async () => {
  const server = await createTestServer();

  try {
    const response = await fetch(`${server.url}/api/health`, {
      method: "POST"
    });
    const body = await response.json();

    assert.equal(response.status, 405);
    assert.equal(body.error, "Method Not Allowed");
  } finally {
    await server.close();
  }
});

test("GET a una ruta inexistente devuelve 404", async () => {
  const server = await createTestServer();

  try {
    const response = await fetch(`${server.url}/api/unknown`);
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.error, "Not Found");
  } finally {
    await server.close();
  }
});
