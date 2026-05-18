export interface KeywordEntry {
  keyword: string;
  count: number;
  nicheRating: NicheRating;
  viability: "real" | "noise";
  aiImageFit: "high" | "medium" | "low";
  aiAssessment: string;
  researchedAt: string;
  source: "manual" | "ai_generated";
}

export type NicheRating = "high_niche" | "medium_niche" | "moderate" | "saturated";

export interface KeywordsData {
  keywords: KeywordEntry[];
}

export interface ConfigData {
  thresholds: {
    high_niche: number;
    medium_niche: number;
    moderate: number;
  };
  contentType: string;
}

export interface Session {
  id: string;
  date: string;
  topic: string;
  keywordsResearched: string[];
  ideasGenerated: string[];
}

export interface SessionsData {
  sessions: Session[];
}

export interface ScrapeResult {
  keyword: string;
  count: number;
  scrapedAt: string;
}

export const DEFAULT_CONFIG: ConfigData = {
  thresholds: {
    high_niche: 2000,
    medium_niche: 15000,
    moderate: 50000,
  },
  contentType: "ai_generated_images",
};
