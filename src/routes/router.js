const { getHealth } = require("../controllers/health-controller");
const { getHome } = require("../controllers/home-controller");
const { sendJson } = require("../shared/http");

const routes = {
  "/": {
    GET: getHome
  },
  "/api/health": {
    GET: getHealth
  }
};

function createRouter() {
  return (req, res) => {
    const requestUrl = new URL(req.url, "http://localhost");
    const route = routes[requestUrl.pathname];

    if (!route) {
      sendJson(res, 404, {
        error: "Not Found",
        message: "La ruta solicitada no existe."
      });
      return;
    }

    const handler = route[req.method];

    if (!handler) {
      sendJson(res, 405, {
        error: "Method Not Allowed",
        message: `El metodo ${req.method} no esta permitido para esta ruta.`
      });
      return;
    }

    handler(req, res);
  };
}

module.exports = {
  createRouter
};
