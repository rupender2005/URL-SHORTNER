const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const { createUrlRouter } = require("../routes/urlRoutes");

test("creates links and reports redirect counts", async () => {
  const links = new Map();
  const model = {
    async create(link) { links.set(link.shortCode, link); return link; },
    async findOne({ shortCode }) { return links.get(shortCode); },
    async findOneAndUpdate({ shortCode }) {
      const link = links.get(shortCode);
      if (link) link.clicks++;
      return link;
    },
  };
  const app = express();
  app.use(express.json());
  app.use("/api", createUrlRouter(model, () => "abc123"));
  const server = await new Promise(resolve => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
  });
  const base = "http://127.0.0.1:" + server.address().port + "/api";
  try {
    const created = await fetch(base + "/shorten", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ originalUrl: "https://example.com/" }),
    });
    assert.equal(created.status, 201);
    const redirect = await fetch(base + "/abc123", { redirect: "manual" });
    assert.equal(redirect.status, 302);
    assert.equal(redirect.headers.get("location"), "https://example.com/");
    const stats = await (await fetch(base + "/stats/abc123")).json();
    assert.equal(stats.clicks, 1);
    assert.equal((await fetch(base + "/missing")).status, 404);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
