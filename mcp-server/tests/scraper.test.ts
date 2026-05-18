import { describe, it, expect } from "vitest";
import { parseResultCount } from "../src/scraper.js";

describe("parseResultCount", () => {
  describe("with Adobe Stock HTML structure", () => {
    it("extracts count from a typical result count element", () => {
      // Adobe Stock renders a result count in the search results area.
      // The parser should find "N results" text regardless of wrapper element.
      const html = `
        <html><body>
          <div class="search-results-header">
            <span class="results-count">8,432 results</span>
          </div>
          <div class="search-results-grid">
            <div class="result-item">Image 1</div>
          </div>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBe(8432);
    });

    it("extracts count from nb_results class pattern", () => {
      // Some versions of the page use nb_results or similar class names
      const html = `
        <html><body>
          <div id="search-results">
            <p class="nb_results">
              <strong>8,432</strong> results
            </p>
          </div>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBe(8432);
    });

    it("extracts count from data-search-results-count attribute", () => {
      // The page might embed the count as a data attribute
      const html = `
        <html><body>
          <div data-search-results-count="8432">
            Showing results for "office"
          </div>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBe(8432);
    });

    it("extracts count from embedded JSON in script tag", () => {
      // Adobe Stock sometimes includes search metadata in a script tag
      const html = `
        <html><body>
          <script type="application/json" id="__NEXT_DATA__">
            {"props":{"searchResults":{"nb_results":8432,"keyword":"office"}}}
          </script>
          <div>Loading...</div>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBe(8432);
    });

    it("extracts count from total_results in search_pagination JSON", () => {
      // Adobe Stock embeds total_results in inline JSON data
      const html = `
        <html><body>
          <script>window.__STORE__={"search_pagination":{"total_results":36030865}}</script>
          <div>Search results</div>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBe(36030865);
    });

    it("extracts count from total_results in inline script with other data", () => {
      // total_results embedded within a larger script block
      const html = `
        <html><body>
          <script>var config = {"ui":"v2"};</script>
          <script>window.searchState={"filters":{},"search_pagination":{"total_results":1542,"page":1}};</script>
          <div id="app">Loading...</div>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBe(1542);
    });
  });

  describe("with varying count formats", () => {
    it("handles count with no comma separator (small count)", () => {
      const html = `
        <html><body>
          <div class="search-results-header">
            <span>342 results</span>
          </div>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBe(342);
    });

    it("handles large counts with multiple commas", () => {
      const html = `
        <html><body>
          <div class="search-results-header">
            <span>1,234,567 results</span>
          </div>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBe(1234567);
    });

    it("handles count with period separator (European format)", () => {
      // Some localized pages might use periods instead of commas
      const html = `
        <html><body>
          <div class="search-results-header">
            <span>1.234.567 results</span>
          </div>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBe(1234567);
    });

    it("handles count with surrounding whitespace", () => {
      const html = `
        <html><body>
          <div class="search-results-header">
            <span>  8,432  results  </span>
          </div>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBe(8432);
    });

    it("handles 'See N results' pattern", () => {
      const html = `
        <html><body>
          <div class="filter-header">
            <button>See 12,345 results</button>
          </div>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBe(12345);
    });
  });

  describe("edge cases", () => {
    it("returns null when count cannot be found", () => {
      const html = `<html><body><div>No matching content here</div></body></html>`;
      const count = parseResultCount(html);
      expect(count).toBeNull();
    });

    it("returns null for empty HTML", () => {
      const count = parseResultCount("");
      expect(count).toBeNull();
    });

    it("returns null for HTML with no body content", () => {
      const html = `<html><head><title>Adobe Stock</title></head><body></body></html>`;
      const count = parseResultCount(html);
      expect(count).toBeNull();
    });

    it("returns null for DataDome/CAPTCHA blocked page", () => {
      // When the bot is blocked, we get a CAPTCHA page instead of results
      const html = `
        <html lang="en"><head><title>adobe.com</title></head>
        <body style="margin:0">
          <p id="cmsg">Please enable JS and disable any ad blocker</p>
          <script data-cfasync="false">var dd={'rt':'i','cid':'blocked'}</script>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBeNull();
    });

    it("does not match unrelated numbers in the page", () => {
      // Numbers that are not result counts should be ignored
      const html = `
        <html><body>
          <div>Price: $45.99</div>
          <div>Image dimensions: 4000 x 3000 pixels</div>
          <footer>Copyright 2024 Adobe</footer>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBeNull();
    });

    it("handles zero results", () => {
      const html = `
        <html><body>
          <div class="search-results-header">
            <span>0 results</span>
          </div>
        </body></html>
      `;
      const count = parseResultCount(html);
      expect(count).toBe(0);
    });
  });
});
