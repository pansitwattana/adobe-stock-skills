import { chromium, Browser } from "playwright";

let browser: Browser | null = null;

/**
 * Get or launch a shared browser instance.
 * Uses the system Chrome (channel: "chrome") in headless mode for best
 * compatibility with bot protection (DataDome detects headless-shell).
 * Falls back to bundled Chromium if system Chrome isn't available.
 */
async function getBrowser(): Promise<Browser> {
  if (!browser || !browser.isConnected()) {
    try {
      // Prefer system Chrome — it has a real browser fingerprint
      browser = await chromium.launch({
        channel: "chrome",
        headless: true,
        args: [
          "--disable-blink-features=AutomationControlled",
          "--no-sandbox",
        ],
      });
    } catch {
      // Fall back to bundled Chromium
      browser = await chromium.launch({
        headless: true,
        args: [
          "--disable-blink-features=AutomationControlled",
          "--no-sandbox",
        ],
      });
    }
  }
  return browser;
}

/**
 * Fetch a page's fully-rendered HTML using Playwright.
 * Opens a new browser context, navigates to the URL, waits for content,
 * and returns the rendered HTML.
 */
export async function fetchRenderedHtml(url: string): Promise<string> {
  const b = await getBrowser();
  const context = await b.newContext({
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    locale: "en-US",
    viewport: { width: 1280, height: 720 },
    // Bypass common bot detection signals
    javaScriptEnabled: true,
    bypassCSP: true,
  });

  const page = await context.newPage();

  // Remove the webdriver flag that bot detectors look for
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => false });
  });

  try {
    // Navigate with domcontentloaded — don't wait for networkidle
    // because DataDome/analytics scripts make continuous requests
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });

    // Wait for DataDome challenge to resolve and real content to load.
    // The challenge page is small (~2KB) and redirects/replaces with real content.
    await page.waitForFunction(
      () => {
        const body = document.body?.textContent || "";
        // Real page indicators: result count text, search images, or large DOM
        return (
          /\d[\d,]*\s+results/i.test(body) ||
          document.querySelector("[data-search-results-count]") !== null ||
          document.querySelectorAll("img[src*='ftcdn']").length > 3 ||
          document.querySelectorAll("img[src*='stock.adobe']").length > 3 ||
          // Page has substantial content (not the tiny challenge page)
          (document.body?.innerHTML.length || 0) > 50000
        );
      },
      { timeout: 25000 }
    ).catch(() => {
      // Proceed even if timeout — parseResultCount handles failures
    });

    // Brief wait for any final rendering
    await page.waitForTimeout(2000);

    return await page.content();
  } finally {
    await context.close();
  }
}

/**
 * Close the shared browser instance. Call on process exit.
 */
export async function closeBrowser(): Promise<void> {
  if (browser && browser.isConnected()) {
    await browser.close();
    browser = null;
  }
}
