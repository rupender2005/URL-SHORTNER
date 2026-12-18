const express = require("express");
const crypto = require("crypto");
const UrlModel = require("../models/urlModel");

function generateShortCode() {
  return crypto.randomBytes(4).toString("hex").slice(0, 6);
}

function createUrlRouter(Url = UrlModel, createCode = generateShortCode) {
  const router = express.Router();

  router.post("/shorten", async (req, res) => {
    try {
      const { originalUrl } = req.body || {};
      if (!originalUrl) return res.status(400).json({ message: "URL is required" });
      const link = await Url.create({ originalUrl, shortCode: createCode(), clicks: 0 });
      res.status(201).json({ shortCode: link.shortCode, clicks: link.clicks });
    } catch {
      res.status(500).json({ message: "Server error" });
    }
  });

  router.get("/stats/:code", async (req, res) => {
    try {
      const link = await Url.findOne({ shortCode: req.params.code });
      if (!link) return res.status(404).json({ message: "URL not found" });
      res.json({ originalUrl: link.originalUrl, shortCode: link.shortCode, clicks: link.clicks || 0 });
    } catch {
      res.status(500).json({ message: "Server error" });
    }
  });

  router.get("/:code", async (req, res) => {
    try {
      const link = await Url.findOneAndUpdate(
        { shortCode: req.params.code },
        { $inc: { clicks: 1 } },
        { new: true }
      );
      if (!link) return res.status(404).send("URL not found");
      res.redirect(link.originalUrl);
    } catch {
      res.status(500).send("Server error");
    }
  });
  return router;
}

module.exports = { createUrlRouter };
