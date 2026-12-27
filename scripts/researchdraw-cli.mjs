#!/usr/bin/env node

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const APP_DIR = path.join(REPO_ROOT, "excalidraw-app");
const BUILD_DIR = path.join(APP_DIR, "build");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".wasm": "application/wasm",
  ".map": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

const printHelp = () => {
  console.log(`ResearchDraw — Publication-Grade Academic Diagrams

Usage:
  researchdraw [options]

Options:
  -p, --port <number>   Port to serve on (default: 3173 or $RESEARCHDRAW_PORT)
  --host <addr>         Host interface to bind (default: 127.0.0.1)
  -o, --open            Open ResearchDraw in the default browser
  --dev                 Start Vite dev server with hot-module reload
  --build               Rebuild production bundle before starting
  -h, --help            Show this help message
`);
};

const parseArgs = (argv) => {
  const opts = {
    port: Number(process.env.RESEARCHDRAW_PORT) || 3173,
    portExplicit: Boolean(process.env.RESEARCHDRAW_PORT),
    host: process.env.RESEARCHDRAW_HOST || "127.0.0.1",
    open: false,
    dev: false,
    build: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      opts.help = true;
    } else if (arg === "-o" || arg === "--open") {
      opts.open = true;
    } else if (arg === "--dev") {
      opts.dev = true;
    } else if (arg === "--build") {
      opts.build = true;
    } else if (arg === "-p" || arg === "--port") {
      const next = argv[++i];
      const parsed = Number(next);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
        console.error(`Invalid port: ${next}`);
        process.exit(1);
      }
      opts.port = parsed;
      opts.portExplicit = true;
    } else if (arg.startsWith("--port=")) {
      const parsed = Number(arg.slice("--port=".length));
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
        console.error(`Invalid port: ${arg}`);
        process.exit(1);
      }
      opts.port = parsed;
      opts.portExplicit = true;
    } else if (arg === "--host") {
      opts.host = argv[++i] || "127.0.0.1";
    } else if (arg.startsWith("--host=")) {
      opts.host = arg.slice("--host=".length) || "127.0.0.1";
    } else {
      console.error(`Unknown option: ${arg}`);
      printHelp();
      process.exit(1);
    }
  }
  return opts;
};

const openBrowser = (url) => {
  const tryCmd = (cmd, args) => {
    try {
      const child = spawn(cmd, args, {
        stdio: "ignore",
        detached: true,
      });
      child.unref();
      return true;
    } catch {
      return false;
    }
  };

  if (process.platform === "darwin") {
    tryCmd("open", [url]);
    return;
  }
  if (process.platform === "win32") {
    tryCmd("cmd.exe", ["/c", "start", "", url]);
    return;
  }
  // WSL2 or Linux desktop
  if (process.env.WSL_DISTRO_NAME) {
    if (tryCmd("wslview", [url])) {
      return;
    }
    tryCmd("cmd.exe", ["/c", "start", "", url]);
    return;
  }
  tryCmd("xdg-open", [url]);
};

const isExistingResearchDraw = (host, port) =>
  new Promise((resolve) => {
    const req = http.get(
      { host, port, path: "/", timeout: 800 },
      (res) => {
        let body = "";
        res.on("data", (chunk) => {
          if (body.length < 4096) {
            body += chunk.toString("utf8");
          }
        });
        res.on("end", () => {
          resolve(body.includes("ResearchDraw"));
        });
      },
    );
    req.on("error", () => resolve(false));
    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });
  });

const ensureBuilt = (forceBuild) => {
  const indexHtml = path.join(BUILD_DIR, "index.html");
  if (!forceBuild && fs.existsSync(indexHtml)) {
    return;
  }
  console.log("Building ResearchDraw production bundle...");
  const result = spawnSync("pnpm", ["build"], {
    cwd: REPO_ROOT,
    stdio: "inherit",
    env: {
      ...process.env,
      COREPACK_ENABLE_DOWNLOAD_PROMPT: "0",
    },
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
};

const createStaticServer = () => {
  const indexPath = path.join(BUILD_DIR, "index.html");

  return http.createServer((req, res) => {
    const rawUrl = req.url || "/";
    let pathname = "/";
    try {
      pathname = decodeURIComponent(rawUrl.split("?")[0]);
    } catch {
      res.writeHead(400);
      res.end("Bad Request");
      return;
    }

    const normalized = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
    let filePath = path.join(BUILD_DIR, normalized);

    if (!filePath.startsWith(BUILD_DIR)) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    let stat = null;
    try {
      stat = fs.statSync(filePath);
    } catch {
      stat = null;
    }

    if (stat && stat.isDirectory()) {
      filePath = path.join(filePath, "index.html");
      try {
        stat = fs.statSync(filePath);
      } catch {
        stat = null;
      }
    }

    // SPA fallback for client-side routes
    if (!stat || !stat.isFile()) {
      filePath = indexPath;
      try {
        stat = fs.statSync(filePath);
      } catch {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const isHashedAsset =
      normalized.startsWith("/assets/") || normalized.startsWith("assets/");

    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": stat.size,
      "Cache-Control": isHashedAsset
        ? "public, max-age=31536000, immutable"
        : "no-cache",
    });

    if (req.method === "HEAD") {
      res.end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    stream.on("error", () => {
      if (!res.headersSent) {
        res.writeHead(500);
      }
      res.end();
    });
    stream.pipe(res);
  });
};

const listenOnPort = (server, host, port) =>
  new Promise((resolve, reject) => {
    const onError = (err) => {
      server.removeListener("listening", onListening);
      reject(err);
    };
    const onListening = () => {
      server.removeListener("error", onError);
      resolve();
    };
    server.once("error", onError);
    server.once("listening", onListening);
    server.listen(port, host);
  });

const main = async () => {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  if (opts.dev) {
    const args = [
      "--dir",
      APP_DIR,
      "exec",
      "vite",
      "--port",
      String(opts.port),
      "--host",
      opts.host,
    ];
    if (opts.open) {
      args.push("--open");
    }
    const child = spawn("pnpm", args, {
      cwd: REPO_ROOT,
      stdio: "inherit",
      env: {
        ...process.env,
        COREPACK_ENABLE_DOWNLOAD_PROMPT: "0",
      },
    });
    child.on("exit", (code) => process.exit(code ?? 0));
    return;
  }

  ensureBuilt(opts.build);

  const server = createStaticServer();
  let port = opts.port;

  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      await listenOnPort(server, opts.host, port);
      const displayHost = opts.host === "127.0.0.1" ? "localhost" : opts.host;
      const url = `http://${displayHost}:${port}/`;
      console.log(`ResearchDraw is running at ${url}`);
      console.log(`  Local:   http://127.0.0.1:${port}/`);
      console.log(`  Press Ctrl+C to stop.`);
      if (opts.open) {
        openBrowser(url);
      }
      return;
    } catch (err) {
      if (err && err.code === "EADDRINUSE") {
        if (await isExistingResearchDraw(opts.host, port)) {
          const displayHost =
            opts.host === "127.0.0.1" ? "localhost" : opts.host;
          const url = `http://${displayHost}:${port}/`;
          console.log(`ResearchDraw is already running at ${url}`);
          if (opts.open) {
            openBrowser(url);
          }
          return;
        }
        if (opts.portExplicit) {
          console.error(`Port ${port} is already in use.`);
          process.exit(1);
        }
        port += 1;
        continue;
      }
      throw err;
    }
  }

  console.error("Could not find an available port for ResearchDraw.");
  process.exit(1);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
