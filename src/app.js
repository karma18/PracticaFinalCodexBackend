const { createRouter } = require("./routes/router");
const { userRepository } = require("./repositories/user-repository");

class App {
  constructor() {
    userRepository.reset();
    this.router = createRouter();
  }

  handle(req, res) {
    this.router(req, res);
  }
}

function createApp() {
  return new App();
}

module.exports = {
  App,
  createApp
};
