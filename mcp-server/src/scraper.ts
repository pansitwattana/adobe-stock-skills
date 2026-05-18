import * as cheerio from "cheerio";

/**
 * Parse the result count from Adobe Stock search page HTML.
 * Returns the count as a number, or null if not found.
 *
 * Uses multiple strategies to extract the count, making the parser
 * resilient to minor HTML structure changes:
 *
 * 1. Data attribute: Look for data-search-results-count
 * 2. Embedded JSON: Look for nb_results in script tags
 * 3. CSS selectors: Look for known result count elements
 * 4. Regex fallback: Scan full page text for "N,NNN results" pattern
 *
 * IMPORTANT: If scraping breaks due to Adobe Stock HTML changes,
 * inspect the live page and update the selectors below.
 */
export function parseResultCount(html: string): number | null {
  if (!html || html.trim().length === 0) {
    return null;
  }

  const $ = cheerio.load(html);

  // Bail out early if this is a CAPTCHA/bot-blocked page
  const cmsg = $("#cmsg").text();
  if (cmsg.includes("enable JS") || cmsg.includes("ad blocker")) {
    return null;
  }

  // Strategy 1: Look for data-search-results-count attribute
  const dataAttrEl = $("[data-search-results-count]");
  if (dataAttrEl.length > 0) {
    const attrValue = dataAttrEl.attr("data-search-results-count");
    if (attrValue) {
      const parsed = parseInt(attrValue.replace(/[^\d]/g, ""), 10);
      if (!isNaN(parsed)) {
        return parsed;
      }
    }
  }

  // Strategy 2: Look for result count in embedded JSON (script tags or inline)
  // Adobe Stock uses "total_results" and "nb_results" in their JS data
  const scripts = $("script");
  for (let i = 0; i < scripts.length; i++) {
    const scriptContent = $(scripts[i]).html();
    if (scriptContent) {
      // Try total_results first (found in search_pagination JSON)
      const totalResultsMatch = scriptContent.match(/"total_results"\s*:\s*(\d+)/);
      if (totalResultsMatch) {
        const parsed = parseInt(totalResultsMatch[1], 10);
        if (!isNaN(parsed)) {
          return parsed;
        }
      }
      // Also try nb_results
      const nbResultsMatch = scriptContent.match(/"nb_results"\s*:\s*(\d+)/);
      if (nbResultsMatch) {
        const parsed = parseInt(nbResultsMatch[1], 10);
        if (!isNaN(parsed)) {
          return parsed;
        }
      }
    }
  }

  // Strategy 2b: Search the full HTML for total_results (may be in inline scripts or data)
  const fullHtml = $.html();
  const totalInline = fullHtml.match(/"total_results"\s*:\s*(\d+)/);
  if (totalInline) {
    const parsed = parseInt(totalInline[1], 10);
    if (!isNaN(parsed)) {
      return parsed;
    }
  }

  // Strategy 3: Look for known CSS selectors that Adobe Stock uses for result count
  const selectors = [
    "[class*='result-count']",
    "[class*='ResultCount']",
    "[class*='results-count']",
    "[class*='nb_results']",
    "[class*='search-results-count']",
    "[data-t='result-count']",
    ".nb_results",
    ".results-count",
    ".search-results-count",
  ];

  for (const selector of selectors) {
    const el = $(selector);
    if (el.length > 0) {
      const text = el.first().text();
      const count = extractCountFromText(text);
      if (count !== null) {
        return count;
      }
    }
  }

  // Strategy 4: Regex scan for "N,NNN results" or "See N results" pattern in page text
  const bodyText = $("body").text();
  const count = extractResultCountFromText(bodyText);
  if (count !== null) {
    return count;
  }

  return null;
}

/**
 * Extract a number from text that contains digits (possibly with commas/periods as thousand separators).
 * E.g., "8,432 results" → 8432, "1.234.567 results" → 1234567
 */
function extractCountFromText(text: string): number | null {
  if (!text) return null;

  // Match a number (with optional comma or period thousand separators) followed by "results"
  const match = text.match(/([\d][.\d,]*)\s*results/i);
  if (match) {
    const digits = match[1].replace(/[.,]/g, "");
    const count = parseInt(digits, 10);
    return isNaN(count) ? null : count;
  }

  // Also try just extracting a number if text is very short (likely just a count)
  const trimmed = text.trim();
  if (/^[\d,.\s]+$/.test(trimmed)) {
    const digits = trimmed.replace(/[.,\s]/g, "");
    const count = parseInt(digits, 10);
    return isNaN(count) ? null : count;
  }

  return null;
}

/**
 * Scan body text for patterns like "N,NNN results", "See N results", etc.
 * Specifically avoids matching unrelated numbers (prices, dimensions).
 */
function extractResultCountFromText(text: string): number | null {
  if (!text) return null;

  // Pattern: number (with optional thousand separators) followed by "results"
  // Optionally preceded by "See" or "Showing" or similar
  const patterns = [
    /(?:See|Showing|Found|About)?\s*([\d][.\d,]*)\s+results/i,
    /([\d][.\d,]*)\s+results/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const numStr = match[1];
      const digits = numStr.replace(/[.,]/g, "");
      const count = parseInt(digits, 10);
      if (!isNaN(count)) {
        return count;
      }
    }
  }

  return null;
}

export interface ScrapeSuccess {
  keyword: string;
  count: number;
  scrapedAt: string;
}

export interface ScrapeError {
  keyword: string;
  error: string;
}

/**
 * Fetch Adobe Stock search page and extract result count.
 * Uses Playwright to render the page in a headless browser,
 * bypassing DataDome bot protection.
 */
export async function searchAdobeStock(keyword: string): Promise<ScrapeSuccess | ScrapeError> {
  const { fetchRenderedHtml } = await import("./browser.js");

  const encodedKeyword = encodeURIComponent(keyword);
  const url = `https://stock.adobe.com/search?k=${encodedKeyword}`;

  try {
    const html = await fetchRenderedHtml(url);
    const count = parseResultCount(html);

    if (count === null) {
      return {
        keyword,
        error:
          "Could not extract result count from page. Adobe Stock HTML may have changed or the request was blocked by bot protection.",
      };
    }

    return {
      keyword,
      count,
      scrapedAt: new Date().toISOString(),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { keyword, error: `Scrape failed: ${message}` };
  }
}
