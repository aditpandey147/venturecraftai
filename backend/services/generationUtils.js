const mongoose = require("mongoose");
const ai = require("./aiService");
const axios = require("axios");
const fs = require("node:fs/promises");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const mediaDir = path.resolve(
  process.env.VENTURE_MEDIA_DIR || path.join(__dirname, "..", "venture-media"),
);
function bad(message, status = 400) {
  const e = new Error(message);
  e.status = status;
  throw e;
}
function str(v, label, max = 2000, required = true) {
  if (v == null && !required) return "";
  if (typeof v !== "string" || v.length > max || (required && !v.trim()))
    bad(`Invalid ${label}`);
  return v.trim();
}
function owner(req) {
  const id = req.user?._id || req.user?.id || req.user?.userId;
  if (!mongoose.isValidObjectId(id)) bad("Authentication required", 401);
  return id;
}
function colors(v) {
  if (v == null) return [];
  if (
    !Array.isArray(v) ||
    v.length > 8 ||
    v.some((c) => typeof c !== "string" || !/^#[0-9a-f]{6}$/i.test(c))
  )
    bad("Invalid brand colors");
  return v;
}
function ratio(v) {
  return ["1:1", "16:9", "9:16", "3:2", "2:3", "4:3", "3:4", "4:5"].includes(v)
    ? v
    : "1:1";
}
async function text(systemPrompt, userMessage, maxTokens = 3000) {
  const out = await ai.chat({ systemPrompt, userMessage, maxTokens });
  if (!out) throw Error("Empty generation");
  return out;
}
async function json(
  system,
  user,
  validate = (value) =>
    value && typeof value === "object" && !Array.isArray(value),
) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const raw = await ai.chat({
      systemPrompt:
        system +
        "\nReturn a valid JSON object only. Use double-quoted keys and strings, no markdown or trailing commas." +
        (attempt
          ? "\nThe previous output was invalid. Return complete, concise JSON."
          : ""),
      userMessage: user,
      jsonMode: true,
      temperature: 0.3,
      maxTokens: 3000,
    });
    try {
      const value = JSON.parse(
        String(raw || "")
          .trim()
          .replace(/^```(?:json)?\s*/i, "")
          .replace(/\s*```$/, ""),
      );
      if (!validate(value)) throw new Error("Unexpected JSON structure");
      return value;
    } catch (error) {
      console.warn(`AI JSON attempt ${attempt + 1} failed: ${error.message}`);
    }
  }
  bad("AI returned an invalid response. Please generate again.", 502);
}
// Provider output URLs only; never fetch a URL submitted by a user.
async function persist(url, kind) {
  const u = new URL(url);
  if (
    u.protocol !== "https:" ||
    !/(^|\.)replicate\.delivery$/i.test(u.hostname)
  )
    throw Error("Unexpected provider media host");
  const r = await axios.get(u.href, {
    responseType: "arraybuffer",
    timeout: 120000,
    maxContentLength: 100 * 1024 * 1024,
    maxRedirects: 0,
  });
  const mime = String(r.headers["content-type"] || "").split(";")[0];
  const ext = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "video/mp4": "mp4",
    "video/webm": "webm",
  }[mime];
  if (!ext || !mime.startsWith(kind + "/"))
    throw Error("Unexpected media format");
  await fs.mkdir(mediaDir, { recursive: true });
  const name = randomUUID() + "." + ext;
  await fs.writeFile(path.join(mediaDir, name), r.data, { flag: "wx" });
  return "/venture-media/" + name;
}
async function makeImage(prompt, aspectRatio = "1:1") {
  const format = ["9:16", "2:3", "3:4", "4:5", "portrait", "story"].includes(
    aspectRatio,
  )
    ? "portrait"
    : ["16:9", "3:2", "4:3", "wide", "landscape"].includes(aspectRatio)
      ? "wide"
      : "square";
  const url = await ai.image({
    prompt,
    aspectRatio: format,
    model: ai.MODELS.IMAGE_SDXL,
  });
  return { providerUrl: url, imageUrl: await persist(url, "image") };
}
const running = new Set();
function wrap(fn, generation = false) {
  return async (req, res) => {
    let key,
      locked = false;
    try {
      const id = owner(req);
      key = String(id);
      if (generation) {
        if (running.has(key)) bad("A generation is already running", 429);
        running.add(key);
        locked = true;
      }
      const data = await fn(req, id);
      res.json({ success: true, data });
    } catch (e) {
      if (!e.status) console.error("VentureCraft request failed:", e.message);
      res
        .status(e.status || 500)
        .json({
          success: false,
          message: e.status
            ? e.message
            : "Unable to complete request. Please try again.",
        });
    } finally {
      if (locked) running.delete(key);
    }
  };
}
function list(Model) {
  return wrap((req, id) =>
    Model.find({ userId: id }).sort({ createdAt: -1 }).lean(),
  );
}
function get(Model) {
  return wrap(async (req, id) => {
    if (!mongoose.isValidObjectId(req.params.id)) bad("Invalid ID");
    const item = await Model.findOne({ _id: req.params.id, userId: id }).lean();
    if (!item) bad("Not found", 404);
    return item;
  });
}
function remove(Model) {
  return wrap(async (req, id) => {
    if (!mongoose.isValidObjectId(req.params.id)) bad("Invalid ID");
    const item = await Model.findOneAndDelete({
      _id: req.params.id,
      userId: id,
    });
    if (!item) bad("Not found", 404);
    return { id: req.params.id };
  });
}
module.exports = {
  bad,
  str,
  colors,
  ratio,
  text,
  json,
  makeImage,
  wrap,
  list,
  get,
  remove,
  mediaDir,
};
