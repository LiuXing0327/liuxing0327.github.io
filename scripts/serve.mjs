import { startPreviewServer } from "./preview-server.mjs";

const portIndex = process.argv.indexOf("--port");
const port = Number(
  portIndex >= 0 ? process.argv[portIndex + 1] : process.env.PORT || 3000,
);
const server = startPreviewServer(port);
server.on("listening", () =>
  console.log(`流星手记预览：http://localhost:${port}`),
);
server.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
