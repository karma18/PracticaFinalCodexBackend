const { randomUUID, scryptSync } = require("node:crypto");

const seedUsers = [
  createSeedUser({
    id: "8eb04e2d-4604-4acd-a1ac-06dad0b063fa",
    name: "Ana Torres",
    email: "ana@empresa.com",
    role: "Admin",
    password: "123456",
    salt: "seed-salt-ana-001"
  }),
  createSeedUser({
    id: "8b6f3d04-b7d9-42c0-a2f6-38c349c5ae24",
    name: "Luis Diaz",
    email: "luis@empresa.com",
    role: "Editor",
    password: "123456",
    salt: "seed-salt-luis-002"
  })
];

class UserRepository {
  constructor() {
    this.reset();
  }

  reset() {
    this.users = seedUsers.map((user) => ({ ...user }));
  }

  findAll() {
    return [...this.users];
  }

  findById(id) {
    return this.users.find((user) => user.id === id) || null;
  }

  findByEmail(email) {
    const normalizedEmail = email.trim().toLowerCase();
    return this.users.find((user) => user.email === normalizedEmail) || null;
  }

  create({ name, email, passwordHash, role = "Viewer" }) {
    const user = {
      id: randomUUID(),
      name,
      role,
      email: email.trim().toLowerCase(),
      passwordHash,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      resetToken: null,
      resetTokenExpiresAt: null
    };

    this.users.push(user);

    return user;
  }

  update(id, changes) {
    const user = this.findById(id);

    if (!user) {
      return null;
    }

    Object.assign(user, changes, {
      updatedAt: new Date().toISOString()
    });

    return user;
  }

  remove(id) {
    const index = this.users.findIndex((user) => user.id === id);

    if (index === -1) {
      return false;
    }

    this.users.splice(index, 1);
    return true;
  }
}

function createSeedUser({ id, name, email, role, password, salt }) {
  const passwordHash = `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
  const timestamp = "2026-04-17T00:00:00.000Z";

  return {
    id,
    name,
    role,
    email,
    passwordHash,
    createdAt: timestamp,
    updatedAt: timestamp,
    resetToken: null,
    resetTokenExpiresAt: null
  };
}

const userRepository = new UserRepository();

module.exports = {
  seedUsers,
  userRepository
};
