function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);

  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });

  res.end(body);
}

function sendText(res, statusCode, text, contentType = "text/plain; charset=utf-8") {
  res.writeHead(statusCode, {
    "Content-Type": contentType,
    "Content-Length": Buffer.byteLength(text)
  });

  res.end(text);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let rawData = "";

    req.on("data", (chunk) => {
      rawData += chunk;

      if (rawData.length > 1e6) {
        reject(new Error("Body too large"));
      }
    });

    req.on("end", () => {
      if (!rawData) {
        resolve({});
        return;
      }

      try {
        const parsed = JSON.parse(rawData);
        resolve(parsed);
      } catch (_error) {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", () => {
      reject(new Error("Unable to read request body"));
    });
  });
}
function sendNoContent(res) {
  res.writeHead(204);
  res.end();
}

module.exports = {
  readJsonBody,
  sendJson,
  sendText,
  sendNoContent,
  setCorsHeaders
};
