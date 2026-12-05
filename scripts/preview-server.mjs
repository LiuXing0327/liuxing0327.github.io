import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("out");
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};
export function startPreviewServer(listenPort = 3000) {
  if (!fs.existsSync(path.join(root, "index.html"))) {
    throw new Error("尚未生成网站，请先运行 npm run build。");
  }
  return http
    .createServer((request, response) => {
      try {
        const url = new URL(request.url, "http://localhost");
        let requested = path.resolve(
          root,
          `.${decodeURIComponent(url.pathname)}`,
        );
        if (requested !== root && !requested.startsWith(`${root}${path.sep}`)) {
          response.writeHead(403).end("Forbidden");
          return;
        }
        if (fs.existsSync(requested) && fs.statSync(requested).isDirectory()) {
          if (!url.pathname.endsWith("/")) {
            response
              .writeHead(308, { Location: `${url.pathname}/${url.search}` })
              .end();
            return;
          }
          requested = path.join(requested, "index.html");
        }
        const exists =
          fs.existsSync(requested) && fs.statSync(requested).isFile();
        const file = exists ? requested : path.join(root, "404.html");
        response.writeHead(exists ? 200 : 404, {
          "Content-Type":
            mimeTypes[path.extname(file)] || "application/octet-stream",
          "X-Content-Type-Options": "nosniff",
        });
        if (request.method === "HEAD") response.end();
        else fs.createReadStream(file).pipe(response);
      } catch {
        response.writeHead(400).end("Bad Request");
      }
    })
    .listen(listenPort, "127.0.0.1");
}
