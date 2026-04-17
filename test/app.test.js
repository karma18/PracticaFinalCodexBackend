const http = require("node:http");
const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../src/app");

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

test("GET /api/health responde con estado y timestamp", async () => {
  const server = await createTestServer();

  try {
    const response = await fetch(`${server.url}/api/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.status, "ok");
    assert.ok(Date.parse(body.timestamp));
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
