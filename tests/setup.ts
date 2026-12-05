import { once } from "node:events";
import { startPreviewServer } from "../scripts/preview-server.mjs";

export default async function setup() {
  const server = startPreviewServer(4173);
  await once(server, "listening");
  return () =>
    new Promise<void>((resolve, reject) => {
      server.closeAllConnections();
      server.close((error) => (error ? reject(error) : resolve()));
    });
}
