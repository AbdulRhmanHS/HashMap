module.exports = {
  transform: {
    "^.+\\.js$": ["babel-jest", { sourceMaps: "inline" }],
  },
  testEnvironment: "node",
};
