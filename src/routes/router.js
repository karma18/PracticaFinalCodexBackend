const { getHealth } = require("../controllers/health-controller");
const { getHome } = require("../controllers/home-controller");
const { forgotPassword, login, register } = require("../controllers/auth-controller");
const usersController = require("../controllers/users-controller");
const { getOpenApi } = require("../controllers/docs-controller");
const { sendJson, sendNoContent, setCorsHeaders } = require("../shared/http");

const routes = [
  { method: "GET", pattern: /^\/$/, handler: getHome },
  { method: "GET", pattern: /^\/api\/health$/, handler: getHealth },
  { method: "POST", pattern: /^\/api\/auth\/register$/, handler: register },
  { method: "POST", pattern: /^\/api\/auth\/login$/, handler: login },
  { method: "POST", pattern: /^\/api\/auth\/forgot-password$/, handler: forgotPassword },
  { method: "POST", pattern: /^\/api\/auth\/recover-password$/, handler: forgotPassword },
  { method: "GET", pattern: /^\/api\/docs\/openapi\.json$/, handler: getOpenApi },
  { method: "GET", pattern: /^\/api\/users$/, handler: usersController.list },
  { method: "POST", pattern: /^\/api\/users$/, handler: usersController.create },
  {
    method: "GET",
    pattern: /^\/api\/users\/(?<id>[a-f0-9-]+)$/,
    handler: usersController.get
  },
  {
    method: "PUT",
    pattern: /^\/api\/users\/(?<id>[a-f0-9-]+)$/,
    handler: usersController.update
  },
  {
    method: "DELETE",
    pattern: /^\/api\/users\/(?<id>[a-f0-9-]+)$/,
    handler: usersController.remove
  }
];

function createRouter() {

  return (req, res) => {
    const requestUrl = new URL(req.url, "http://localhost");
    setCorsHeaders(res);

    if (req.method === "OPTIONS") {
      sendNoContent(res);
      return;
    }

    const matches = routes.filter((route) => route.pattern.test(requestUrl.pathname));

    if (matches.length === 0) {
      sendJson(res, 404, {
        error: "Not Found",
        message: "La ruta solicitada no existe."
      });
      return;
    }

    const route = matches.find((candidate) => candidate.method === req.method);
    if (!route) {
      sendJson(res, 405, {
        error: "Method Not Allowed",
        message: `El metodo ${req.method} no esta permitido para esta ruta.`
      });
      return;
    }

    const params = requestUrl.pathname.match(route.pattern)?.groups || {};
    route.handler(req, res, params);
  };
}

module.exports = {
  createRouter
};
