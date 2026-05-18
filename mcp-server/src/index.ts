import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { Storage } from "./storage.js";
import { searchAdobeStock } from "./scraper.js";
import { NicheRating } from "./types.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../../data");

const storage = new Storage(DATA_DIR);

const server = new McpServer({
  name: "adobe-stock-research",
  version: "0.1.0",
});

// Track last request time for rate limiting
let lastRequestTime = 0;

async function rateLimit(): Promise<void> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  const delay = 2000; // 2 seconds between requests
  if (elapsed < delay) {
    await new Promise((resolve) => setTimeout(resolve, delay - elapsed));
  }
  lastRequestTime = Date.now();
}

server.tool(
  "search_stock",
  "Search Adobe Stock for a keyword and return the result count",
  { keyword: z.string().describe("The search keyword to look up on Adobe Stock") },
  async ({ keyword }) => {
    // Check cache — skip if researched within 24 hours
    const existing = await storage.getKeywords();
    const cached = existing.find((k) => k.keyword.toLowerCase() === keyword.toLowerCase());
    if (cached) {
      const age = Date.now() - new Date(cached.researchedAt).getTime();
      const twentyFourHours = 24 * 60 * 60 * 1000;
      if (age < twentyFourHours) {
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify({
                keyword: cached.keyword,
                count: cached.count,
                scrapedAt: cached.researchedAt,
                cached: true,
              }),
            },
          ],
        };
      }
    }

    await rateLimit();
    const result = await searchAdobeStock(keyword);

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(result),
        },
      ],
    };
  }
);

server.tool(
  "get_keywords",
  "Get all tracked keywords, optionally filtered by niche rating",
  {
    filter: z
      .enum(["high_niche", "medium_niche", "moderate", "saturated"])
      .optional()
      .describe("Filter by niche rating"),
  },
  async ({ filter }) => {
    const keywords = await storage.getKeywords(filter as NicheRating | undefined);
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(keywords),
        },
      ],
    };
  }
);

server.tool(
  "save_keyword",
  "Save a keyword research result to tracking",
  {
    keyword: z.string(),
    count: z.number(),
    nicheRating: z.enum(["high_niche", "medium_niche", "moderate", "saturated"]),
    viability: z.enum(["real", "noise"]),
    aiImageFit: z.enum(["high", "medium", "low"]),
    aiAssessment: z.string(),
    source: z.enum(["manual", "ai_generated"]),
  },
  async (params) => {
    await storage.saveKeyword({
      ...params,
      researchedAt: new Date().toISOString(),
    });
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify({ success: true }),
        },
      ],
    };
  }
);

server.tool("get_config", "Get current niche threshold configuration", {}, async () => {
  const config = await storage.getConfig();
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(config),
      },
    ],
  };
});

server.tool(
  "update_config",
  "Update niche threshold configuration",
  {
    high_niche: z.number().optional().describe("Max result count for high niche rating"),
    medium_niche: z.number().optional().describe("Max result count for medium niche rating"),
    moderate: z.number().optional().describe("Max result count for moderate rating"),
  },
  async (params) => {
    const current = await storage.getConfig();
    const updated = {
      ...current,
      thresholds: {
        high_niche: params.high_niche ?? current.thresholds.high_niche,
        medium_niche: params.medium_niche ?? current.thresholds.medium_niche,
        moderate: params.moderate ?? current.thresholds.moderate,
      },
    };
    await storage.updateConfig(updated);
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(updated),
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

// Clean up browser on exit
process.on("SIGINT", async () => {
  const { closeBrowser } = await import("./browser.js");
  await closeBrowser();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  const { closeBrowser } = await import("./browser.js");
  await closeBrowser();
  process.exit(0);
});

main().catch(console.error);
