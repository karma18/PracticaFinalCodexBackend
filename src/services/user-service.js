const { randomBytes, scryptSync, timingSafeEqual } = require("node:crypto");
const { userRepository } = require("../repositories/user-repository");

function sanitizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validateEmail(email) {
  const normalizedEmail = sanitizeText(email).toLowerCase();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(normalizedEmail)) {
    return null;
  }

  return normalizedEmail;
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function comparePassword(password, storedPasswordHash) {
  const [salt, hash] = storedPasswordHash.split(":");
  if (!salt || !hash) {
    return false;
  }

  const derivedHash = scryptSync(password, salt, 64);
  const originalHash = Buffer.from(hash, "hex");

  if (derivedHash.length !== originalHash.length) {
    return false;
  }

  return timingSafeEqual(derivedHash, originalHash);
}

function validateUserInput(payload, { isUpdate = false } = {}) {
  const name = sanitizeText(payload.fullName ?? payload.name);
  const email = validateEmail(payload.email);
  const password = sanitizeText(payload.password);
  const role = sanitizeText(payload.role);

  const errors = [];

  if (!isUpdate || payload.name !== undefined) {
    if (!name || name.length < 2) {
      errors.push("El nombre es obligatorio y debe tener al menos 2 caracteres.");
    }
  }

  if (!isUpdate || payload.email !== undefined) {
    if (!email) {
      errors.push("El correo electronico es invalido.");
    }
  }

  if (!isUpdate || payload.password !== undefined) {
    if (!password || password.length < 6) {
      errors.push("La contrasena es obligatoria y debe tener al menos 6 caracteres.");
    }
  }

  if (!isUpdate || payload.role !== undefined) {
    if (payload.role !== undefined && !role) {
      errors.push("El rol es obligatorio.");
    }
  }

  return {
    errors,
    values: {
      name,
      email,
      password,
      role
    }
  };
}

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    fullName: user.name,
    role: user.role || "Viewer",
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

function listUsers() {
  return userRepository.findAll().map(toPublicUser);
}

function getUserById(id) {
  const user = userRepository.findById(id);
  return user ? toPublicUser(user) : null;
}

function createUser(payload) {
  const normalizedPayload = {
    ...payload,
    password: payload.password || "123456"
  };
  const validation = validateUserInput(normalizedPayload);
  if (validation.errors.length > 0) {
    return { error: validation.errors.join(" "), statusCode: 400 };
  }

  if (userRepository.findByEmail(validation.values.email)) {
    return { error: "Ya existe un usuario con este correo.", statusCode: 409 };
  }

  const user = userRepository.create({
    name: validation.values.name,
    email: validation.values.email,
    role: validation.values.role || "Viewer",
    passwordHash: hashPassword(validation.values.password)
  });

  return { user: toPublicUser(user) };
}

function updateUser(id, payload) {
  const existingUser = userRepository.findById(id);

  if (!existingUser) {
    return { error: "Usuario no encontrado.", statusCode: 404 };
  }

  const validation = validateUserInput(payload, { isUpdate: true });
  if (validation.errors.length > 0) {
    return { error: validation.errors.join(" "), statusCode: 400 };
  }

  if (payload.email !== undefined) {
    const userWithSameEmail = userRepository.findByEmail(validation.values.email);

    if (userWithSameEmail && userWithSameEmail.id !== id) {
      return { error: "Ya existe un usuario con este correo.", statusCode: 409 };
    }
  }

  const updatePayload = {};

  if (payload.name !== undefined || payload.fullName !== undefined) {
    updatePayload.name = validation.values.name;
  }

  if (payload.email !== undefined) {
    updatePayload.email = validation.values.email;
  }

  if (payload.password !== undefined) {
    updatePayload.passwordHash = hashPassword(validation.values.password);
  }

  if (payload.role !== undefined) {
    updatePayload.role = validation.values.role;
  }

  const updatedUser = userRepository.update(id, updatePayload);

  return { user: toPublicUser(updatedUser) };
}

function deleteUser(id) {
  const deleted = userRepository.remove(id);

  if (!deleted) {
    return { error: "Usuario no encontrado.", statusCode: 404 };
  }

  return { ok: true };
}

function registerUser(payload) {
  return createUser({
    ...payload,
    role: "Viewer"
  });
}

function loginUser(payload) {
  const email = validateEmail(payload.email);
  const password = sanitizeText(payload.password);

  if (!email || !password) {
    return { error: "Correo y contrasena son obligatorios.", statusCode: 400 };
  }

  const user = userRepository.findByEmail(email);

  if (!user || !comparePassword(password, user.passwordHash)) {
    return { error: "Credenciales invalidas.", statusCode: 401 };
  }

  const token = randomBytes(24).toString("hex");

  return {
    token,
    user: toPublicUser(user)
  };
}

function requestPasswordRecovery(payload) {
  const email = validateEmail(payload.email);

  if (!email) {
    return { error: "Correo electronico invalido.", statusCode: 400 };
  }

  const user = userRepository.findByEmail(email);

  if (!user) {
    return {
      message:
        "Si el correo existe en el sistema, se enviaran instrucciones de recuperacion."
    };
  }

  const resetToken = randomBytes(32).toString("hex");
  const resetTokenExpiresAt = new Date(Date.now() + 1000 * 60 * 15).toISOString();

  userRepository.update(user.id, {
    resetToken,
    resetTokenExpiresAt
  });

  return {
    message:
      "Si el correo existe en el sistema, se enviaran instrucciones de recuperacion.",
    recovery: {
      token: resetToken,
      expiresAt: resetTokenExpiresAt
    }
  };
}

module.exports = {
  createUser,
  deleteUser,
  getUserById,
  listUsers,
  loginUser,
  registerUser,
  requestPasswordRecovery,
  updateUser
};
