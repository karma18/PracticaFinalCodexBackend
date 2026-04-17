const { createRouter } = require("./routes/router");

class App {
  constructor() {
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
