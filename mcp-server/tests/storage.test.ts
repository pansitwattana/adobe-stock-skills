import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { Storage } from "../src/storage.js";
import { KeywordEntry, ConfigData } from "../src/types.js";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";

describe("Storage", () => {
  let storage: Storage;
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "stock-test-"));
    storage = new Storage(tempDir);
  });

  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  describe("keywords", () => {
    it("returns empty array when no keywords file exists", async () => {
      const result = await storage.getKeywords();
      expect(result).toEqual([]);
    });

    it("saves and retrieves a keyword", async () => {
      const keyword: KeywordEntry = {
        keyword: "minimalist workspace",
        count: 8432,
        nicheRating: "medium_niche",
        viability: "real",
        aiImageFit: "high",
        aiAssessment: "Clean compositions",
        researchedAt: "2026-05-18T10:30:00Z",
        source: "manual",
      };

      await storage.saveKeyword(keyword);
      const result = await storage.getKeywords();

      expect(result).toHaveLength(1);
      expect(result[0].keyword).toBe("minimalist workspace");
      expect(result[0].count).toBe(8432);
    });

    it("updates existing keyword instead of duplicating", async () => {
      const keyword: KeywordEntry = {
        keyword: "minimalist workspace",
        count: 8432,
        nicheRating: "medium_niche",
        viability: "real",
        aiImageFit: "high",
        aiAssessment: "Clean compositions",
        researchedAt: "2026-05-18T10:30:00Z",
        source: "manual",
      };

      await storage.saveKeyword(keyword);
      await storage.saveKeyword({ ...keyword, count: 9000 });
      const result = await storage.getKeywords();

      expect(result).toHaveLength(1);
      expect(result[0].count).toBe(9000);
    });

    it("filters keywords by niche rating", async () => {
      const high: KeywordEntry = {
        keyword: "rare topic",
        count: 500,
        nicheRating: "high_niche",
        viability: "real",
        aiImageFit: "high",
        aiAssessment: "Very niche",
        researchedAt: "2026-05-18T10:30:00Z",
        source: "manual",
      };
      const saturated: KeywordEntry = {
        keyword: "business meeting",
        count: 245000,
        nicheRating: "saturated",
        viability: "real",
        aiImageFit: "medium",
        aiAssessment: "Very common",
        researchedAt: "2026-05-18T10:30:00Z",
        source: "manual",
      };

      await storage.saveKeyword(high);
      await storage.saveKeyword(saturated);
      const result = await storage.getKeywords("high_niche");

      expect(result).toHaveLength(1);
      expect(result[0].keyword).toBe("rare topic");
    });
  });

  describe("config", () => {
    it("returns default config when no config file exists", async () => {
      const config = await storage.getConfig();
      expect(config.thresholds.high_niche).toBe(2000);
      expect(config.thresholds.medium_niche).toBe(15000);
      expect(config.thresholds.moderate).toBe(50000);
    });

    it("saves and retrieves config", async () => {
      await storage.updateConfig({
        thresholds: { high_niche: 3000, medium_niche: 20000, moderate: 60000 },
        contentType: "ai_generated_images",
      });
      const config = await storage.getConfig();
      expect(config.thresholds.high_niche).toBe(3000);
    });
  });
});
