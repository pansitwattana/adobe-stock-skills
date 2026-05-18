import fs from "node:fs/promises";
import path from "node:path";
import { KeywordEntry, KeywordsData, ConfigData, NicheRating, DEFAULT_CONFIG } from "./types.js";

export class Storage {
  private dataDir: string;

  constructor(dataDir: string) {
    this.dataDir = dataDir;
  }

  private keywordsPath(): string {
    return path.join(this.dataDir, "keywords.json");
  }

  private configPath(): string {
    return path.join(this.dataDir, "config.json");
  }

  private async ensureDir(): Promise<void> {
    await fs.mkdir(this.dataDir, { recursive: true });
  }

  private async readJson<T>(filePath: string, fallback: T): Promise<T> {
    try {
      const content = await fs.readFile(filePath, "utf-8");
      return JSON.parse(content) as T;
    } catch {
      return fallback;
    }
  }

  private async writeJson<T>(filePath: string, data: T): Promise<void> {
    await this.ensureDir();
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
  }

  async getKeywords(filter?: NicheRating): Promise<KeywordEntry[]> {
    const data = await this.readJson<KeywordsData>(this.keywordsPath(), { keywords: [] });
    if (filter) {
      return data.keywords.filter((k) => k.nicheRating === filter);
    }
    return data.keywords;
  }

  async saveKeyword(entry: KeywordEntry): Promise<void> {
    const data = await this.readJson<KeywordsData>(this.keywordsPath(), { keywords: [] });
    const existingIndex = data.keywords.findIndex((k) => k.keyword === entry.keyword);
    if (existingIndex >= 0) {
      data.keywords[existingIndex] = entry;
    } else {
      data.keywords.push(entry);
    }
    await this.writeJson(this.keywordsPath(), data);
  }

  async getConfig(): Promise<ConfigData> {
    return this.readJson<ConfigData>(this.configPath(), DEFAULT_CONFIG);
  }

  async updateConfig(config: ConfigData): Promise<void> {
    await this.writeJson(this.configPath(), config);
  }
}
