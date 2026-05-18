Auto-research multiple topics for niche keywords on Adobe Stock.

## Instructions

This is a 2-phase process: PLAN first, then EXECUTE after user confirms.

### Phase 1: Topic Plan (always do this first)

The user may provide topics or ask for suggestions: $ARGUMENTS

**If user provided topics:** Organize them and present the plan.
**If user wants suggestions:** Brainstorm 10 broad topics that are:
- High demand on stock photo sites (businesses, blogs, ads need these)
- Good fit for AI-generated images (product shots, lifestyle scenes, conceptual)
- Diverse across industries (don't cluster in one area)
- Think about what SELLS: business, health, food, tech, lifestyle, nature, beauty, education

Present the plan as a numbered list:

```
Auto-Research Plan — <N> topics

   1. <topic> — <why this is promising for AI stock>
   2. <topic> — <why>
   3. <topic> — <why>
   ...

Each topic will:
  → Generate 10 keyword variations
  → Scrape Adobe Stock for result counts
  → Drill down into best niches (1 more round)
  → Estimated: ~<N> scrapes, ~<M> minutes

Ready to start? (y/adjust topics first)
```

Wait for user confirmation before proceeding. The user may want to swap, add, or remove topics.

### Phase 2: Execute (after user confirms)

Run the auto-research script. This uses a Node.js script that does ALL scraping without Claude API calls, then saves results for Claude to analyze at the end.

**Step 1:** Generate the keyword variations yourself (this is the only Claude-heavy part). For EACH topic, produce 10 keyword variations following these rules:
- Natural search terms a buyer would type
- 2-4 simple words
- No artsy jargon
- NO brand names or trademarks (Olaplex, Dyson, CoolSculpting, Botox, etc.) — AI-generated images with brand names can't be sold as stock. Always use generic terms instead (e.g., "bond repair hair" not "olaplex", "lip filler injection" not "juvederm")
- Mix of: who/where/what/scene/trend angles

**Step 2:** Run the scraping script to check all keywords at once:

```bash
cd "/Users/jjsmac/Creative Studio/adobe-stock-agents"
node --input-type=module -e "
import { searchAdobeStock } from './mcp-server/dist/scraper.js';
import { closeBrowser } from './mcp-server/dist/browser.js';
import fs from 'node:fs';

const keywords = [
  // ALL keywords from all topics go here
];

const results = [];
for (const kw of keywords) {
  const result = await searchAdobeStock(kw);
  results.push(result);
  console.log(JSON.stringify(result));
  await new Promise(r => setTimeout(r, 2000));
}

fs.writeFileSync('data/auto-research-results.json', JSON.stringify(results, null, 2));
await closeBrowser();
console.log('Done:', results.length, 'keywords scraped');
"
```

**Step 3:** After scraping completes, read the results and identify HIGH NICHE keywords (count < 2000). For each high-niche hit, generate 5 more drill-down keywords and run another scraping batch.

**Step 4:** After all scraping is done, analyze ALL results:
- Rate each keyword (niche rating, viability, AI fit)
- Save viable keywords using the Storage class
- Present a summary grouped by topic

### Output Format (final summary)

```
Auto-Research Complete — <N> topics, <M> keywords checked

TOPIC: <topic name>
  BEST FINDS:
  * "<keyword>" — <count> results [High Niche] | AI-Fit: <rating>
  * "<keyword>" — <count> results [High Niche] | AI-Fit: <rating>
  WORTH EXPLORING:
  * "<keyword>" — <count> results [Medium Niche]

TOPIC: <next topic>
  ...

OVERALL TOP 10 (across all topics):
  1. "<keyword>" — <count> results | <topic>
  2. "<keyword>" — <count> results | <topic>
  ...

Saved <N> keywords to tracking.
View full results at http://localhost:3456
```
