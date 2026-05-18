Expand a keyword into creative niche variations and cross-check each against Adobe Stock.

## Instructions

The user's seed keyword: $ARGUMENTS

### Phase 1: Creative Keyword Expansion

Generate 8-12 keyword variations from the seed. Be CREATIVE but REALISTIC — these must be keywords that a real stock photo buyer (designer, marketer, content creator) would actually search for.

**Expansion strategies — use a MIX of these:**
- **Who is in the photo:** Add a subject (e.g., "remote work" → "woman working from home", "team video call")
- **Where it happens:** Add a setting (e.g., "remote work" → "home office setup", "working at cafe")
- **What's the use case:** Think about what article/ad/blog this goes on (e.g., "remote work" → "online meeting", "digital workspace")
- **Specific scene:** Describe a moment a buyer can picture (e.g., "remote work" → "laptop on kitchen table", "working on couch")
- **Trend variation:** Add a trendy but natural modifier (e.g., "remote work" → "hybrid work office", "coworking space modern")

**CRITICAL RULES — keyword quality:**
- Keywords must be NATURAL SEARCH TERMS — what a real person would type into a search box
- Think like a Google search, NOT like an AI art prompt
- 2-4 simple, common words that make sense together
- NO artsy jargon: avoid "negative space", "aerial view", "flat lay", "abstract", "concept", "aesthetic"
- NO keyword stuffing or forced combinations
- NO brand names or trademarks (Olaplex, Dyson, CoolSculpting, Botox, etc.) — AI-generated images with brand associations can't be sold as stock. Use generic terms instead (e.g., "bond repair hair" not "olaplex treatment", "vacuum hair dryer" not "dyson airwrap")
- Test: "Would a marketing manager type this into Adobe Stock?" If no, discard it
- GOOD examples: "woman laptop cafe", "home office setup", "online team meeting", "bond repair hair"
- BAD examples: "olaplex treatment", "dyson hair dryer", "minimalist workspace zen aesthetic"

### Phase 2: Cross-Check on Adobe Stock

For each generated keyword:
1. Call the `search_stock` MCP tool to get the result count
2. Wait for the result before moving to the next keyword (respect rate limiting)

### Phase 3: Rate and Rank

1. Call `get_config` to get niche thresholds
2. For each keyword, determine:
   - **Niche Rating:** based on count vs thresholds
   - **Viability:** is this a real keyword buyers search for? (real/noise)
   - **AI-Image Fit:** can AI generators produce high-quality results? (high/medium/low)
3. Save ONLY the keywords rated as "real" viability using the `save_keyword` MCP tool (source: "ai_generated")
4. Sort results: best opportunities first (lowest count among viable keywords)

### Output Format

```
Keyword Expansion: "<seed keyword>"

   BEST OPPORTUNITIES:
   1. "<keyword>" — <count> results [High Niche]
      AI-Fit: <high/medium/low> | <one-line creative rationale>
   2. "<keyword>" — <count> results [High Niche]
      AI-Fit: <high/medium/low> | <one-line creative rationale>

   WORTH EXPLORING:
   3. "<keyword>" — <count> results [Medium Niche]
      AI-Fit: <high/medium/low> | <one-line creative rationale>

   TOO COMPETITIVE:
   4. "<keyword>" — <count> results [Saturated]

   NOISE (skipped):
   - "<keyword>" — not a realistic search term

   Saved <N> keywords to tracking.
   Use /stock-research <keyword> to deep-dive any result.
```

Skip any section that has zero entries. Always show the BEST OPPORTUNITIES section first.
