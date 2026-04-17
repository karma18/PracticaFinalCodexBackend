const http = require("node:http");
const { createApp } = require("./app");
const { getPort } = require("./config/env");
const { logInfo } = require("./shared/logger");

const port = getPort();
const app = createApp();

const server = http.createServer((req, res) => {
  app.handle(req, res);
});

server.listen(port, () => {
  logInfo("server_started", {
    port
  });
});
