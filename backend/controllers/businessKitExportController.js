const mongoose = require("mongoose");
const BusinessKit = require("../models/BusinessKit");
const exporter = require("../services/businessKitExportService");
const active = new Set();
function handle(all) {
  return async (req, res) => {
    const userId = req.user?._id || req.user?.id || req.user?.userId;
    if (!mongoose.isValidObjectId(userId))
      return res
        .status(401)
        .json({ success: false, message: "Authentication required" });
    if (!mongoose.isValidObjectId(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid kit ID" });
    const key = String(userId);
    if (active.has(key))
      return res
        .status(429)
        .json({ success: false, message: "An export is already running" });
    if (active.size >= 3)
      return res
        .status(503)
        .json({ success: false, message: "Export service busy. Try again." });
    active.add(key);
    try {
      const kit = await BusinessKit.findOne({
        _id: req.params.id,
        userId,
      }).lean();
      if (!kit)
        return res
          .status(404)
          .json({ success: false, message: "Business kit not found" });
      let buffer, filename, mime;
      if (all) {
        buffer = await exporter.zip(kit);
        filename = exporter.slug(kit.title) + ".zip";
        mime = "application/zip";
      } else {
        const index = Number(req.params.index);
        const asset = /^\d+$/.test(req.params.index) && kit.assets?.[index];
        if (!asset)
          return res
            .status(404)
            .json({ success: false, message: "Resource not found" });
        buffer = await exporter.assetBuffer(kit, asset);
        filename = exporter.fileName(kit, asset);
        mime = asset.type === "document" ? "application/pdf" : "image/png";
      }
      res
        .set({
          "Content-Type": mime,
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        })
        .send(buffer);
    } catch (e) {
      console.error("Business kit export:", e.message);
      if (!res.headersSent)
        res
          .status(e.status || 500)
          .json({
            success: false,
            message: e.status
              ? e.message
              : "Unable to export business kit. Please try again.",
          });
    } finally {
      active.delete(key);
    }
  };
}
exports.downloadAsset = handle(false);
exports.downloadZip = handle(true);
