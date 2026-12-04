"use strict";
// Safe Gamer: a tiny static server. No dependencies. Serves public/ with strict security headers,
// so the app itself follows the advice it gives. Nothing about the user is sent anywhere or stored on the server.
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "public");
const PORT = process.env.PORT || 8080;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".ico": "image/x-icon",
  ".png": "image/png",
};

// The same hardening we tell players about, applied to this site.
const SECURITY = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; " +
    "connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; " +
    "form-action 'self'; frame-ancestors 'none'",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=()",
};

function send(res, status, body, type, extra) {
  const headers = Object.assign({ "Content-Type": type || "text/plain; charset=utf-8" }, SECURITY, extra || {});
  res.writeHead(status, headers);
  res.end(body);
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "Method not allowed");

  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/healthz") return send(res, 200, "ok");

  // Resolve the request to a file inside ROOT, never outside it.
  let rel = decodeURIComponent(url.pathname);
  if (rel === "/") rel = "/home.html";
  else if (rel === "/app" || rel === "/app.html") rel = "/index.html";
  const filePath = path.join(ROOT, rel);
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) return send(res, 403, "Forbidden");

  fs.readFile(filePath, (err, data) => {
    if (err) {
      // Single-page app: unknown paths fall back to index.html.
      return fs.readFile(path.join(ROOT, "index.html"), (e2, idx) =>
        e2 ? send(res, 404, "Not found") : send(res, 200, idx, TYPES[".html"], { "Cache-Control": "no-cache" }));
    }
    const type = TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    send(res, 200, req.method === "HEAD" ? "" : data, type, { "Cache-Control": "no-cache" });
  });
});

server.listen(PORT, () => console.log(`Safe Gamer on :${PORT}`));
