View or update the niche rating thresholds.

## Instructions

The user may provide new threshold values: $ARGUMENTS

**If no arguments provided (or "show" / "view"):**
1. Call the `get_config` MCP tool.
2. Display current thresholds:

Current Niche Thresholds:
   High Niche:    < <high_niche> results
   Medium Niche:  < <medium_niche> results
   Moderate:      < <moderate> results
   Saturated:     >= <moderate> results

   Content Type: <contentType>

**If arguments contain new threshold values:**
1. Parse the values from the user's input. They might say things like:
   - "high_niche 3000 medium_niche 20000 moderate 60000"
   - "set high to 5000"
   - "increase moderate to 80000"
2. Call the `update_config` MCP tool with the new values.
3. Display the updated thresholds in the same format as above, confirming the change.
