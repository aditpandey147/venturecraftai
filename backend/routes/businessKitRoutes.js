const express = require("express");
const c = require("../controllers/businessKitController");
const exportsController = require("../controllers/businessKitExportController");
module.exports = function (auth) {
  const r = express.Router();
  r.use(auth);
  r.post("/generate", c.generate);
  r.get("/progress/:token", c.progress);
  r.get("/stats", c.stats);
  r.get("/", c.list);
  r.get("/:id/export/zip", exportsController.downloadZip);
  r.get("/:id/export/:index", exportsController.downloadAsset);
  r.get("/:id", c.get);
  r.delete("/:id", c.remove);
  return r;
};
