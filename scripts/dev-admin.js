const { spawn } = require("node:child_process");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const nextCli = require.resolve("next/dist/bin/next", { paths: [projectRoot] });
const server = spawn(
  process.execPath,
  [nextCli, "dev", "--port", "3005"],
  {
    cwd: projectRoot,
    env: { ...process.env, EHITNET_ADMIN_DEV: "1" },
    stdio: "inherit",
  },
);

server.on("error", (error) => {
  console.error("Could not start the Admin development server:", error);
  process.exitCode = 1;
});

server.on("exit", (code, signal) => {
  process.exitCode = code ?? (signal ? 1 : 0);
});
