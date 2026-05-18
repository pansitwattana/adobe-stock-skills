Research a keyword on Adobe Stock to determine its niche potential.

## Instructions

The user wants to research the keyword: $ARGUMENTS

1. Call the `search_stock` MCP tool with the keyword.
2. Read the result. If there's an error, report it to the user and stop.
3. Call the `get_config` MCP tool to get current niche thresholds.
4. Based on the result count, determine the niche rating:
   - Below `high_niche` threshold → "High Niche"
   - Below `medium_niche` threshold → "Medium Niche"
   - Below `moderate` threshold → "Moderate Competition"
   - Above `moderate` threshold → "Saturated"
5. Apply your AI judgment to assess:
   - **Brand check:** If the keyword contains a brand name or trademark (Olaplex, Dyson, CoolSculpting, Botox, Juvederm, etc.), flag viability as "noise" — AI-generated images with brand associations can't be sold as stock. Suggest a generic alternative instead.
   - **Viability:** Is this a keyword a real stock photo buyer would search for? If the count is very low (under the high_niche threshold), be extra critical — is this actually a useful search term, or is it noise/gibberish/too obscure?
   - **AI-Image Fit:** Can AI image generators (Midjourney, DALL-E, Firefly) produce high-quality images for this keyword? Rate as high/medium/low.
6. Call the `save_keyword` MCP tool to save the result with all fields.
7. Output the result in this format:

"<keyword>"
   Results: <count>
   Niche Rating: <rating>
   Viability: <real or noise — with brief explanation>
   AI-Image Fit: <high/medium/low — with brief explanation>
   Saved to tracking
