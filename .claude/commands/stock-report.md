Show a report of all tracked keywords ranked by niche opportunity.

## Instructions

1. Call the `get_keywords` MCP tool (no filter) to get all tracked keywords.
2. Call the `get_config` MCP tool to get current thresholds.
3. If no keywords are tracked yet, tell the user to use `/stock-research <keyword>` to start.
4. Group keywords by niche rating and sort each group by count (ascending).
5. Output in this format:

Your Keyword Tracker (<total> keywords)

   HIGH NICHE (best opportunities):
   * "<keyword>" — <count> results | AI-Fit: <high/medium/low>
   * "<keyword>" — <count> results | AI-Fit: <high/medium/low>

   MEDIUM NICHE:
   * "<keyword>" — <count> results | AI-Fit: <high/medium/low>

   MODERATE COMPETITION:
   * "<keyword>" — <count> results | AI-Fit: <high/medium/low>

   SATURATED (skip):
   * "<keyword>" — <count> results | AI-Fit: <high/medium/low>

Skip any group that has zero keywords. Only show groups that have at least one keyword.
Mark keywords with viability "noise" with a warning indicator.
