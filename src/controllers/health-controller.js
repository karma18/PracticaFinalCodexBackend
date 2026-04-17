const { sendJson } = require("../shared/http");

function getHealth(_req, res) {
  sendJson(res, 200, {
    status: "ok",
    timestamp: new Date().toISOString()
  });
}

module.exports = {
  getHealth
};
