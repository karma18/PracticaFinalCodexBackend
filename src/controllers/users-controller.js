const { readJsonBody, sendJson } = require("../shared/http");
const {
  createUser,
  deleteUser,
  getUserById,
  listUsers,
  updateUser
} = require("../services/user-service");

function list(_req, res) {
  const users = listUsers();
  sendJson(res, 200, {
    items: users,
    data: users,
    total: users.length
  });
}

function get(_req, res, params) {
  const user = getUserById(params.id);

  if (!user) {
    sendJson(res, 404, {
      error: "NotFound",
      message: "Usuario no encontrado."
    });
    return;
  }

  sendJson(res, 200, {
    user,
    data: user
  });
}

async function create(req, res) {
  try {
    const payload = await readJsonBody(req);
    const result = createUser(payload);

    if (result.error) {
      sendJson(res, result.statusCode, {
        error: "ValidationError",
        message: result.error
      });
      return;
    }

    sendJson(res, 201, {
      message: "Usuario creado correctamente.",
      user: result.user,
      data: result.user
    });
  } catch (error) {
    sendJson(res, 400, {
      error: "BadRequest",
      message: error.message
    });
  }
}

async function update(req, res, params) {
  try {
    const payload = await readJsonBody(req);
    const result = updateUser(params.id, payload);

    if (result.error) {
      sendJson(res, result.statusCode, {
        error: "ValidationError",
        message: result.error
      });
      return;
    }

    sendJson(res, 200, {
      message: "Usuario actualizado correctamente.",
      user: result.user,
      data: result.user
    });
  } catch (error) {
    sendJson(res, 400, {
      error: "BadRequest",
      message: error.message
    });
  }
}

function remove(_req, res, params) {
  const result = deleteUser(params.id);

  if (result.error) {
    sendJson(res, result.statusCode, {
      error: "NotFound",
      message: result.error
    });
    return;
  }

  sendJson(res, 200, {
    message: "Usuario eliminado correctamente."
  });
}

module.exports = {
  create,
  get,
  list,
  remove,
  update
};
