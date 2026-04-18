const { randomUUID } = require("node:crypto");

class UserRepository {
  constructor() {
    this.users = [];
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

  create({ name, email, passwordHash }) {
    const user = {
      id: randomUUID(),
      name,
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

const userRepository = new UserRepository();

module.exports = {
  userRepository
};
