const puppeteer = require("puppeteer");
const Handlebars = require("handlebars");
const MarkdownIt = require("markdown-it");
const JSZip = require("jszip");
const sharp = require("sharp");
const fs = require("node:fs/promises");
const path = require("node:path");
const { mediaDir } = require("./generationUtils");
const md = new MarkdownIt({
  html: false,
  linkify: false,
  breaks: true,
}).disable(["image", "link", "autolink"]);
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const slug = (v) =>
  String(v || "business-kit")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80) || "business-kit";
const fileName = (kit, asset) =>
  `${slug(kit.title)}-${slug(asset.name)}.${asset.type === "document" ? "pdf" : "png"}`;
const templates = new Map();
const templateNames = new Set([
  "startup-guide",
  "business-plan",
  "startup-roadmap",
  "equipment-checklist",
  "service-catalogue",
  "pricing-guide",
  "business-forms",
  "operational-docs",
  "marketing-plan",
]);
let sharedBrowser, launchPromise;
// Sandbox stays enabled unless explicitly disabled for trusted local testing.
// Read env at launch time, not module import time.
async function getBrowser() {
  if (sharedBrowser?.isConnected()) return sharedBrowser;
  if (!launchPromise) {
    const production =
      String(process.env.NODE_ENV || "")
        .trim()
        .toLowerCase() === "production";
    const localUnsafe =
      !production &&
      String(process.env.CHROME_NO_SANDBOX || "")
        .trim()
        .toLowerCase() === "true";
    const executablePath = (
      process.env.CHROME_PATH ||
      process.env.CHROME_EXECUTABLE_PATH ||
      ""
    ).trim();
    const args = [
      "--disable-dev-shm-usage",
      "--font-render-hinting=none",
      "--force-color-profile=srgb",
      ...(localUnsafe ? ["--no-sandbox", "--disable-setuid-sandbox"] : []),
    ];
    console.log("[PDF] Launching Chrome:", {
      production,
      sandbox: !localUnsafe,
      executablePath: executablePath || puppeteer.executablePath(),
    });
    if (localUnsafe)
      console.warn("[PDF] Sandbox disabled for trusted local testing only.");
    launchPromise = puppeteer
      .launch({
        headless: true,
        ...(executablePath ? { executablePath } : {}),
        args,
        timeout: 60000,
      })
      .then((browser) => {
        sharedBrowser = browser;
        browser.once("disconnected", () => {
          if (sharedBrowser === browser) sharedBrowser = null;
        });
        return browser;
      })
      .catch((error) => {
        if (/No usable sandbox/i.test(error.message)) {
          throw new Error(
            "Chrome sandbox unavailable. Configure a working sandbox, or for trusted local testing only start with NODE_ENV=development CHROME_NO_SANDBOX=true node server.js. Original error: " +
              error.message,
          );
        }
        throw error;
      })
      .finally(() => {
        launchPromise = null;
      });
  }
  return launchPromise;
}
async function closeBrowser() {
  const b =
    sharedBrowser || (launchPromise && (await launchPromise.catch(() => null)));
  sharedBrowser = null;
  if (b) await b.close();
}
async function renderTemplate(kit, asset) {
  const key = slug(asset.name);
  if (!templateNames.has(key))
    throw new Error("Unsupported document template: " + key);
  let template = templates.get(key);
  if (!template || process.env.NODE_ENV !== "production") {
    template = Handlebars.compile(
      await fs.readFile(
        path.join(__dirname, "../templates/pdf", key + ".html"),
        "utf8",
      ),
    );
    if (process.env.NODE_ENV === "production") templates.set(key, template);
  }
  const color = /^#[0-9a-f]{6}$/i.test(kit.colors?.[0] || "")
    ? kit.colors[0]
    : "#7620e8";
  const content = md
    .render(String(asset.content || ""))
    .replace(
      /<li>\s*\[([ xX])\]\s*/g,
      (_, mark) =>
        `<li><span class="task${mark.trim() ? " checked" : ""}"></span> `,
    );
  return template({
    color,
    resource: asset.name,
    title: kit.title || kit.name || "Business Kit",
    category: kit.category,
    country: kit.country,
    audience: kit.audience,
    content,
  });
}
async function pdf(kit, asset, instance) {
  const b = instance || (await getBrowser());
  const context = await b.createBrowserContext();
  try {
    const page = await context.newPage();
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on("request", (r) => {
      if (r.isInterceptResolutionHandled()) return;
      return /^(about:|data:)/.test(r.url()) ? r.continue() : r.abort();
    });
    await page.setContent(await renderTemplate(kit, asset), {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });
    return Buffer.from(
      await page.pdf({
        format: "A4",
        printBackground: true,
        displayHeaderFooter: true,
        timeout: 60000,
        margin: { top: "18mm", bottom: "20mm", left: "17mm", right: "17mm" },
        headerTemplate: `<div style="font-size:9px;color:#64748b;width:100%;padding:0 17mm">${esc(kit.title || kit.name || "Business Kit")}</div>`,
        footerTemplate:
          '<div style="font-size:9px;color:#64748b;width:100%;text-align:center"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
      }),
    );
  } finally {
    await context.close().catch(() => {});
  }
}
async function image(asset) {
  // Only read generated local media; no external URL fetching.
  const match = /^\/venture-media\/([a-f0-9-]{36}\.(?:png|jpg|webp))$/i.exec(
    asset.imageUrl || "",
  );
  if (!match)
    throw Object.assign(new Error("Saved image unavailable"), { status: 404 });
  const local = path.join(mediaDir, match[1]);
  const stat = await fs.stat(local).catch(() => null);
  if (!stat?.isFile() || stat.size > 25 * 1024 * 1024)
    throw Object.assign(new Error("Saved image unavailable"), { status: 404 });
  return sharp(await fs.readFile(local), { limitInputPixels: 40000000 })
    .png()
    .toBuffer();
}
async function assetBuffer(kit, asset, instance) {
  if (asset.type === "document" && asset.content)
    return pdf(kit, asset, instance);
  if (asset.type === "design") return image(asset);
  throw Object.assign(new Error("Resource unavailable"), { status: 404 });
}
async function zip(kit) {
  const archive = new JSZip();
  const assets = kit.assets || [];
  if (!assets.length)
    throw Object.assign(new Error("No resources found"), { status: 404 });
  for (const [i, a] of assets.entries())
    archive.file(
      `${String(i + 1).padStart(2, "0")}-${fileName(kit, a)}`,
      await assetBuffer(kit, a),
    );
  return archive.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}
module.exports = {
  assetBuffer,
  zip,
  slug,
  fileName,
  closeBrowser,
  renderTemplate,
};
