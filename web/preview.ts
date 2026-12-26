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
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "text/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
  ".map": "application/json",
};

// Mirrors the production headers in vercel.json / netlify.toml so the local
// preview exercises the exact CSP the deployed site ships with. The app only
// ever loads its own assets plus blob: URLs it mints itself (canvas exports),
// so `blob:` covers img/media/connect/worker sources.
const SECURITY_HEADERS: Record<string, string> = {
  "Content-Security-Policy":
    "default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' blob:; worker-src 'self' blob:; font-src 'self' data:; manifest-src 'self'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    let filePath = path.normalize(path.join(OUT_DIR, decodeURIComponent(url.pathname)));

    // Keep requests inside the export directory.
    if (!filePath.startsWith(OUT_DIR)) {
      res.writeHead(403, SECURITY_HEADERS);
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
      ...SECURITY_HEADERS,
      "Content-Type": MIME[ext] ?? "application/octet-stream",
      // Only content-hashed build chunks are immutable; the HTML shell and
      // public assets (og.png, sample.mp4, manifest) can change per deploy.
      "Cache-Control":
        ext === ".html"
          ? "no-cache"
          : url.pathname.startsWith("/_next/")
            ? "public, max-age=31536000, immutable"
            : "public, max-age=86400",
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
    res.writeHead(500, SECURITY_HEADERS);
    res.end("Internal Server Error");
  }
}).listen(PORT, HOST, () => {
  console.log(`> Serving ${OUT_DIR} at http://${HOST}:${PORT}`);
});
