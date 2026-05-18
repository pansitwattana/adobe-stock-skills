Expand a keyword into creative niche variations and cross-check each against Adobe Stock.

## Instructions

The user's seed keyword: $ARGUMENTS

### Phase 1: Creative Keyword Expansion

Generate 8-12 keyword variations from the seed. Be CREATIVE but REALISTIC — these must be keywords that a real stock photo buyer (designer, marketer, content creator) would actually search for.

**Expansion strategies — use a MIX of these:**
- **Niche angle:** Add a specific style, mood, or aesthetic (e.g., "office" → "brutalist office interior")
- **Context shift:** Place the subject in unexpected but realistic contexts (e.g., "coffee" → "coffee shop rainy window")
- **Buyer intent:** Think about WHO buys this and WHY (e.g., a wellness brand needs "morning routine soft light", not just "morning")
- **Trend-aware:** Consider current design trends (minimalist, japandi, cottagecore, Y2K, etc.)
- **Composition-specific:** Add visual descriptors that AI generates well (flat lay, aerial view, negative space, symmetrical)
- **Emotional tone:** Add mood keywords (serene, energetic, nostalgic, hopeful)

**Rules:**
- Each keyword should be 2-5 words — specific enough to be niche, broad enough to have real demand
- NO gibberish or keyword-stuffed phrases
- NO overly generic keywords (those will be saturated)
- Every keyword must pass the "would a designer search this?" test
- Focus on what AI image generators do WELL (clean compositions, lifestyle, abstract, conceptual)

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
