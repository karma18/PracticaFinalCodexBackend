const { sendJson } = require("../shared/http");

function getHome(_req, res) {
  sendJson(res, 200, {
    app: "PracticaFinalCodexBackend",
    message: "Backend Node.js ejecutandose correctamente."
  });
}

module.exports = {
  getHome
};
