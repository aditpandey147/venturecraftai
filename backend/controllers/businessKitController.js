const Model = require("../models/BusinessKit");
const Design = require("../models/Design");
const {
  wrap,
  str,
  colors,
  bad,
  text,
  makeImage,
  list,
  get,
  remove,
} = require("../services/generationUtils");
// Ephemeral, owner-scoped progress. No database schema changes.
const progress = new Map();
const validId = (value) =>
  typeof value === "string" && /^[a-f0-9]{32}$/i.test(value);
const progressKey = (id, token) => `${id}:${token}`;
exports.progress = wrap(async (req, id) => {
  if (!validId(req.params.token)) bad("Invalid progress token");
  const state = progress.get(progressKey(id, req.params.token));
  return state || null;
});
const docs = [
  "Startup Guide",
  "Business Plan",
  "Startup Roadmap",
  "Equipment Checklist",
  "Service Catalogue",
  "Pricing Guide",
  "Business Forms",
  "Operational Docs",
  "Marketing Plan",
];
const designs = ["Branding Assets", "Marketing Designs"];
exports.generate = wrap(async (req, id) => {
  const b = req.body;
  const title = str(b.name, "business name", 150);
  const input = {
    title,
    category: str(b.category, "category", 100),
    country: str(b.country, "country", 100),
    audience: str(b.audience, "audience", 500),
    experience: str(b.experience, "experience", 100, false),
    model: str(b.model, "business model", 100, false),
    language: str(b.language, "language", 80, false),
    style: str(b.style, "design style", 100, false),
    colors: colors(b.colors),
    notes: str(b.notes, "notes", 3000, false),
  };
  if (
    !Array.isArray(b.resources) ||
    !b.resources.length ||
    b.resources.length > docs.length + designs.length ||
    b.resources.some((x) => ![...docs, ...designs].includes(x))
  )
    bad("Invalid resources");
  const resources = [...new Set(b.resources)];
  const assets = [];
  const token = b.progressId;
  if (token != null && !validId(token)) bad("Invalid progress token");
  const key = token ? progressKey(id, token) : null;
  const state = {
    total: resources.length,
    completed: [],
    current: null,
    phase: "generating",
  };
  const publish = () => {
    if (key) progress.set(key, { ...state, completed: [...state.completed] });
  };
  publish();
  try {
    for (const name of resources) {
      state.current = name;
      publish();
      const context = JSON.stringify(input);
      if (docs.includes(name)) {
        assets.push({
          name,
          type: "document",
          content: await text(
            "Create a practical editable Markdown business resource. Use placeholders for unknown facts, illustrative numbers and jurisdiction-specific cautions.",
            name + "\n" + context,
            2200,
          ),
        });
      } else if (designs.includes(name)) {
        const { imageUrl } = await makeImage(
          "Professional " + name + " for " + context,
        );
        assets.push({ name, type: "design", imageUrl });
      }
      state.completed.push(name);
      publish();
    }
    state.current = null;
    state.phase = "saving";
    publish();
    const kit = await Model.create({ userId: id, ...input, resources, assets });
    state.phase = "complete";
    publish();
    return kit;
  } catch (error) {
    state.phase = "failed";
    publish();
    throw error;
  } finally {
    if (key) {
      const timer = setTimeout(() => progress.delete(key), 10 * 60 * 1000);
      timer.unref?.();
    }
  }
}, true);
exports.list = list(Model);
exports.get = get(Model);
exports.remove = remove(Model);
exports.stats = wrap(async (req, id) => {
  const kits = await Model.find({ userId: id }).select("assets").lean();
  const assets = kits.flatMap((k) => k.assets || []);
  return {
    totalBusinessKits: kits.length,
    assetsGenerated:
      assets.length + (await Design.countDocuments({ userId: id })),
    brandingAssets: assets.filter((a) => a.name === "Branding Assets").length,
    sellingMaterials: assets.filter(
      (a) => a.name === "Marketing Plan" || a.name === "Marketing Designs",
    ).length,
    activeProjects: 0,
  };
});
