const express = require("express");
const { mediaDir } = require("../services/generationUtils");
module.exports = function mountVentureRoutes(app, auth) {
  if (typeof auth !== "function")
    throw Error("Pass your existing authentication middleware");
  for (const [url, name] of [
    ["niches", "niche"],
    ["business-kits", "businessKit"],
    ["designs", "design"],
    ["products", "product"],
  ])
    app.use("/api/" + url, require("./" + name + "Routes")(auth));
  app.use(
    "/venture-media",
    express.static(mediaDir, {
      index: false,
      dotfiles: "deny",
      setHeaders(res) {
        res.setHeader("X-Content-Type-Options", "nosniff");
      },
    }),
  );
};
