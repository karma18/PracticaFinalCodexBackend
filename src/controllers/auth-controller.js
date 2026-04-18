const { readJsonBody, sendJson } = require("../shared/http");
const {
  loginUser,
  registerUser,
  requestPasswordRecovery
} = require("../services/user-service");

async function register(req, res) {
  try {
    const payload = await readJsonBody(req);
    const result = registerUser(payload);

    if (result.error) {
      sendJson(res, result.statusCode, {
        error: "ValidationError",
        message: result.error
      });
      return;
    }

    sendJson(res, 201, {
      message: "Usuario registrado correctamente.",
      user: result.user
    });
  } catch (error) {
    sendJson(res, 400, {
      error: "BadRequest",
      message: error.message
    });
  }
}

async function login(req, res) {
  try {
    const payload = await readJsonBody(req);
    const result = loginUser(payload);

    if (result.error) {
      sendJson(res, result.statusCode, {
        error: "AuthError",
        message: result.error
      });
      return;
    }

    sendJson(res, 200, {
      message: "Inicio de sesion exitoso.",
      token: result.token,
      user: result.user
    });
  } catch (error) {
    sendJson(res, 400, {
      error: "BadRequest",
      message: error.message
    });
  }
}

async function forgotPassword(req, res) {
  try {
    const payload = await readJsonBody(req);
    const result = requestPasswordRecovery(payload);

    if (result.error) {
      sendJson(res, result.statusCode, {
        error: "ValidationError",
        message: result.error
      });
      return;
    }

    sendJson(res, 200, result);
  } catch (error) {
    sendJson(res, 400, {
      error: "BadRequest",
      message: error.message
    });
  }
}

module.exports = {
  forgotPassword,
  login,
  register
};
