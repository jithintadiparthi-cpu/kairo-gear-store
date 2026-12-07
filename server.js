/**
 * Kairo Gear — Local Backend & Live-Reload Dev Server
 * Uses Node.js built-in modules only (no npm install required).
 * - Serves static frontend files (index.html, style.css, script.js)
 * - Exposes /api/products and /api/orders persisted in data/orders.json
 * - Streams /api/live-reload (SSE) so frontend & backend edits auto-refresh the page
 */

"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "127.0.0.1";
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const BOOT_ID = crypto.randomBytes(6).toString("hex");

const PRODUCTS = [
  {
    id: "kg-audio-01",
    name: "Kairo Studio ANC Headphones",
    category: "Audio",
    price: 12999,
    description:
      "Wireless over-ear headphones with hybrid active noise cancellation, 40-hour battery life, and plush memory foam earcups.",
    image: "images/headphones.avif",
  },
  {
    id: "kg-audio-02",
    name: "Kairo Pulse TWS Earbuds",
    category: "Audio",
    price: 4499,
    description:
      "Low-latency true wireless earbuds featuring 11mm dynamic drivers, dual-mic ENC call clarity, and IPX5 sweat resistance.",
    image: "images/earbuds.avif",
  },
  {
    id: "kg-audio-03",
    name: "Kairo Desk Mic Pro",
    category: "Audio",
    price: 6999,
    description:
      "Cardioid USB-C condenser microphone with a tactile gain dial, tap-to-mute sensor, and weighted acoustic desk stand.",
    image: "images/deskmic.avif",
  },
  {
    id: "kg-desk-01",
    name: "Kairo Tactile 75% Keyboard",
    category: "Desk Setup",
    price: 5499,
    description:
      "Hot-swappable wireless mechanical keyboard with gasket-mounted acoustics, double-shot PBT keycaps, and an aluminum rotary knob.",
    image: "images/keyboard.avif",
  },
  {
    id: "kg-acc-01",
    name: "Kairo Merino Desk Mat",
    category: "Desk Setup",
    price: 1899,
    description:
      "900 x 400mm merino wool felt and natural cork desk mat with anti-fray stitched edges for quiet, cushioned wrist support.",
    image: "images/deskmat.avif",
  },
  {
    id: "kg-desk-03",
    name: "Kairo Dual-Arm Monitor Light",
    category: "Desk Setup",
    price: 1999,
    description:
      "Asymmetric glare-free LED light bar with a wireless rotary dimmer puck and stepless warm-to-cool color temperature.",
    image: "images/monitorlight.avif",
  },
  {
    id: "kg-desk-02",
    name: "Kairo Aero Ergonomic Mouse",
    category: "Accessories",
    price: 1299,
    description:
      "Ultra-light 58g wireless mouse powered by a 26,000 DPI optical sensor, silent micro-switches, and tri-mode connectivity.",
    image: "images/mouse.avif",
  },
  {
    id: "kg-acc-02",
    name: "Kairo 100W GaN Charging Hub",
    category: "Accessories",
    price: 2299,
    description:
      "Compact 4-port USB-C and USB-A GaN fast charger with smart power allocation for laptops, tablets, and phones simultaneously.",
    image: "images/charginghub.avif",
  },
];

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
};

const sseClients = new Set();
const FRONTEND_FILES = ["index.html", "style.css", "script.js"];

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function readOrders() {
  try {
    if (!fs.existsSync(ORDERS_FILE)) return [];
    const raw = fs.readFileSync(ORDERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveOrder(order) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const orders = readOrders();
  orders.unshift(order);
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf8");
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1024 * 64) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function serveStaticFile(reqPath, res) {
  const safePath = reqPath === "/" ? "/index.html" : reqPath;
  const resolved = path.resolve(ROOT_DIR, `.${safePath}`);

  if (!resolved.startsWith(ROOT_DIR)) {
    sendJson(res, 403, { error: "Forbidden" });
    return;
  }

  fs.readFile(resolved, (err, content) => {
    if (err) {
      sendJson(res, err.code === "ENOENT" ? 404 : 500, {
        error: err.code === "ENOENT" ? "Not found" : "Internal server error",
      });
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(content);
  });
}

function handleLiveReloadStream(req, res) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
  });
  res.write(`event: connected\ndata: ${JSON.stringify({ bootId: BOOT_ID })}\n\n`);

  sseClients.add(res);
  req.on("close", () => {
    sseClients.delete(res);
  });
}

function broadcastReload(filename) {
  const data = JSON.stringify({ file: filename, bootId: BOOT_ID });
  for (const client of sseClients) {
    client.write(`event: reload\ndata: ${data}\n\n`);
  }
}

function watchFrontendFiles() {
  let debounceTimer = null;
  for (const filename of FRONTEND_FILES) {
    const filePath = path.join(ROOT_DIR, filename);
    if (!fs.existsSync(filePath)) continue;
    fs.watch(filePath, () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        broadcastReload(filename);
      }, 100);
    });
  }
}

async function handleApiRequest(req, res, pathname) {
  if (req.method === "GET" && pathname === "/api/health") {
    sendJson(res, 200, { status: "ok", bootId: BOOT_ID });
    return;
  }

  if (req.method === "GET" && pathname === "/api/products") {
    sendJson(res, 200, { products: PRODUCTS });
    return;
  }

  if (req.method === "GET" && pathname === "/api/orders") {
    sendJson(res, 200, { orders: readOrders() });
    return;
  }

  if (req.method === "POST" && pathname === "/api/orders") {
    try {
      const payload = await parseJsonBody(req);
      const customerName = typeof payload.customerName === "string" ? payload.customerName.trim() : "";
      const city = typeof payload.city === "string" ? payload.city.trim() : "";
      const rawItems = Array.isArray(payload.items) ? payload.items : [];

      if (!customerName || !city || rawItems.length === 0) {
        sendJson(res, 400, { error: "Name, delivery city, and at least one item are required." });
        return;
      }

      const verifiedItems = [];
      let totalItems = 0;
      let total = 0;

      for (const entry of rawItems) {
        const product = PRODUCTS.find((p) => p.id === entry.productId);
        const quantity = Number(entry.quantity);
        if (!product || !Number.isInteger(quantity) || quantity <= 0) {
          sendJson(res, 400, { error: "Invalid product or quantity in order." });
          return;
        }
        const lineTotal = product.price * quantity;
        verifiedItems.push({
          productId: product.id,
          name: product.name,
          unitPrice: product.price,
          quantity,
          lineTotal,
        });
        totalItems += quantity;
        total += lineTotal;
      }

      const order = {
        orderId: `#KG-${1000 + crypto.randomInt(0, 9000)}`,
        customerName,
        city,
        items: verifiedItems,
        totalItems,
        total,
        createdAt: new Date().toISOString(),
      };

      saveOrder(order);
      sendJson(res, 201, { order });
    } catch (err) {
      sendJson(res, 400, { error: err.message || "Bad request" });
    }
    return;
  }

  if (req.method === "GET" && pathname === "/api/live-reload") {
    handleLiveReloadStream(req, res);
    return;
  }

  sendJson(res, 404, { error: "API route not found" });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  if (url.pathname.startsWith("/api/")) {
    handleApiRequest(req, res, url.pathname);
    return;
  }
  serveStaticFile(url.pathname, res);
});

watchFrontendFiles();

server.listen(PORT, HOST, () => {
  console.log(`Kairo Gear live server running at http://${HOST}:${PORT}`);
});
