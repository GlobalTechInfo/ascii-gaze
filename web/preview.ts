// Zero-dependency static preview server for the `out/` production export.
// Usage: pnpm build && pnpm start   (or: pnpm preview, PORT=3000 by default)
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { statSync } from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve(process.cwd(), "out");
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".gif": "image/gif",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
  ".map": "application/json",
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    let filePath = path.normalize(path.join(OUT_DIR, decodeURIComponent(url.pathname)));

    // Keep requests inside the export directory.
    if (!filePath.startsWith(OUT_DIR)) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    // Root or missing file → the app shell (client-side handles all routes).
    if (url.pathname === "/") {
      filePath = path.join(OUT_DIR, "index.html");
    } else {
      try {
        if (!statSync(filePath).isFile()) filePath = path.join(OUT_DIR, "index.html");
      } catch {
        filePath = path.join(OUT_DIR, "index.html");
      }
    }

    const buf = await readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const headers: Record<string, string> = {
      "Content-Type": MIME[ext] ?? "application/octet-stream",
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=31536000, immutable",
    };

    // Byte ranges so <video> can seek in sample.mp4.
    if (req.headers.range && (ext === ".mp4" || ext === ".webm")) {
      const m = /bytes=(\d*)-(\d*)/.exec(String(req.headers.range));
      const start = m && m[1] ? Number(m[1]) : 0;
      const end = m && m[2] ? Number(m[2]) : buf.length - 1;
      res.writeHead(206, {
        ...headers,
        "Content-Range": `bytes ${start}-${end}/${buf.length}`,
        "Content-Length": String(end - start + 1),
        "Accept-Ranges": "bytes",
      });
      res.end(buf.subarray(start, end + 1));
      return;
    }

    res.writeHead(200, { ...headers, "Content-Length": String(buf.length) });
    res.end(buf);
  } catch {
    res.writeHead(500);
    res.end("Internal Server Error");
  }
}).listen(PORT, HOST, () => {
  console.log(`> Serving ${OUT_DIR} at http://${HOST}:${PORT}`);
});
