function logInfo(event, context = {}) {
  console.info(
    JSON.stringify({
      level: "info",
      event,
      context,
      timestamp: new Date().toISOString()
    })
  );
}

module.exports = {
  logInfo
};
