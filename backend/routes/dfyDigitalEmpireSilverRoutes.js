const express = require("express");
const fs = require("fs");
const path = require("path");
const auth = require("../middleware/auth");

const router = express.Router();

const root = path.resolve(
  __dirname,
  "../public/dfy-digital-empire-silver"
);

const manifest = require(
  "../public/dfy-digital-empire-silver/products-manifest.json"
);

const products = manifest.filter(
  (p) =>
    p.status === "completed" &&
    /^products\/[a-z0-9-]+\.zip$/.test(p.downloadFile)
);

const byId = new Map(
  products.map((p) => [p.id, p])
);

const approved = () =>
  process.env.DFY_SILVER_LICENSE_APPROVED === "true";

// Authentication
router.use(auth);

// Cache control
router.use((req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

// Get all products
router.get("/", (req, res) => {
  const ready = approved();

  return res.json({
    success: true,
    downloadsEnabled: ready,

    data: products.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      category: p.category,
      productType: p.productType,
      description: p.description,
      coverImage: p.coverImage,
      formats: p.formats,
      pageCount: p.pageCount,
      fileSizeBytes: p.fileSizeBytes,
      commercialRights: ready,
      exclusiveRights: false,
    })),
  });
});

// Download product ZIP
router.get("/:id/download", async (req, res, next) => {
  if (!approved()) {
    return res.status(403).json({
      success: false,
      message: "Downloads are pending commercial license approval.",
    });
  }

  const item = byId.get(req.params.id);

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Product not found.",
    });
  }

  const file = path.resolve(root, item.downloadFile);

  try {
    const stat = await fs.promises.stat(file);

    if (!stat.isFile()) {
      return res.status(404).json({
        success: false,
        message: "Product unavailable.",
      });
    }

    return res.download(
      file,
      path.basename(file),
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      },
      (err) => {
        if (err) next(err);
      }
    );
  } catch (error) {
    if (error.code === "ENOENT") {
      return res.status(404).json({
        success: false,
        message: "Product file not found.",
      });
    }

    return next(error);
  }
});

module.exports = router;