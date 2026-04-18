const { openApiDocument } = require("../docs/openapi");
const { sendJson } = require("../shared/http");

function getOpenApi(_req, res) {
  sendJson(res, 200, openApiDocument);
}

module.exports = {
  getOpenApi
};
