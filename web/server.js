import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const PROMPTS_DIR = path.join(ROOT, "prompts");

const app = express();
const PORT = process.env.PORT || 3456;

app.use(express.static(path.join(__dirname, "public")));

// API: Get all keywords
app.get("/api/keywords", async (_req, res) => {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, "keywords.json"), "utf-8");
    const data = JSON.parse(raw);
    res.json(data.keywords || []);
  } catch {
    res.json([]);
  }
});

// API: Get config
app.get("/api/config", async (_req, res) => {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, "config.json"), "utf-8");
    res.json(JSON.parse(raw));
  } catch {
    res.json({
      thresholds: { high_niche: 2000, medium_niche: 15000, moderate: 50000 },
      contentType: "ai_generated_images",
    });
  }
});

// API: List prompt files
app.get("/api/prompts", async (_req, res) => {
  try {
    const files = await fs.readdir(PROMPTS_DIR);
    const mdFiles = files.filter((f) => f.endsWith(".md")).sort().reverse();
    const prompts = [];
    for (const file of mdFiles) {
      const content = await fs.readFile(path.join(PROMPTS_DIR, file), "utf-8");
      const lines = content.split("\n");
      const title = lines[0]?.replace(/^#\s*/, "").replace(/^Prompts:\s*/i, "") || file;
      const date = lines[1]?.replace(/\*\*Date:\*\*\s*/, "").trim() || "";
      const promptLines = lines
        .filter((l) => /^\d+\.\s/.test(l.trim()))
        .map((l) => l.trim());
      prompts.push({ file, title, date, count: promptLines.length, prompts: promptLines });
    }
    res.json(prompts);
  } catch {
    res.json([]);
  }
});

// API: Auto-research results (round1 + round2)
app.get("/api/auto-research", async (_req, res) => {
  try {
    const round1Raw = await fs.readFile(path.join(DATA_DIR, "auto-research-round1.json"), "utf-8");
    const allRaw = await fs.readFile(path.join(DATA_DIR, "auto-research-all.json"), "utf-8");
    const round1 = JSON.parse(round1Raw);
    const all = JSON.parse(allRaw);
    const round1Keywords = new Set(round1.map((r) => r.keyword));
    const round2 = all.filter((a) => !round1Keywords.has(a.keyword));
    res.json({ round1, round2 });
  } catch {
    res.json({ round1: [], round2: [] });
  }
});

app.listen(PORT, () => {
  console.log(`Stock Research Dashboard → http://localhost:${PORT}`);
});
