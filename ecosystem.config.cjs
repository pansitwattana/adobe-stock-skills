module.exports = {
  apps: [
    {
      name: "stock-dashboard",
      script: "web/server.js",
      cwd: __dirname,
      node_args: "--experimental-vm-modules",
      env: {
        PORT: 3456,
      },
      watch: ["web", "data", "prompts"],
      watch_delay: 1000,
      ignore_watch: ["node_modules"],
    },
  ],
};
