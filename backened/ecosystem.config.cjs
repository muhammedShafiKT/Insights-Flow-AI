// Place this file at insightflow-ai/backend/ecosystem.config.js
// cwd/log paths resolve relative to this file's location and $HOME,
// so it works regardless of your EC2 username (ubuntu, ec2-user, etc).
const os = require("os");
const path = require("path");

const logDir = path.join(os.homedir(), "logs");

module.exports = {
  apps: [
    {
      name: "insightflow-server",
      script: "./server.js",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
      },
      max_memory_restart: "300M",
      error_file: path.join(logDir, "server-error.log"),
      out_file: path.join(logDir, "server-out.log"),
      time: true,
    },
    {
      name: "insightflow-workers",
      script: "./workers/index.js",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
      },
      max_memory_restart: "400M",
      error_file: path.join(logDir, "workers-error.log"),
      out_file: path.join(logDir, "workers-out.log"),
      time: true,
    },
  ],
};
