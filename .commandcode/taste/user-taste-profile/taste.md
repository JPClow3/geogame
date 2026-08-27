# User Taste Profile
- Wants subagents invoked for audits framed explicitly as **read-only** ("You are a read-only audit subagent"). Confidence: 0.95
- Repeatedly reinforces non-modification scope with phrasing like "Do not edit, create, delete, or format any files. This is analysis only." Confidence: 0.95
- Expects audit outputs to include **exact absolute file paths and line numbers** as evidence. Confidence: 0.95
- Expects audits to deliver a **concrete recommended model/patch plan**, not just observations. Confidence: 0.9
- Wants audits to cover the full causal surface: formulas, bounds, ordering, producer/consumer trace, initialization, mutation, and tests/fixtures. Confidence: 0.9
- Expects cross-engine interaction analysis (e.g., economy, military, trade, politics, events) when one domain's fields are touched. Confidence: 0.85
- Prefers evidence-backed output: current behavior, evidence, risks — rather than generic advice. Confidence: 0.85
- Asks for regression-test case proposals grounded in the existing architecture, not invented test frameworks. Confidence: 0.8
- Works on a personal simulation/economy project (`geogame`) at `H:\Code\Pessoais\geogame` with country types, economy/demographic fields (unemployment, currencyStrength, HDI, life expectancy, population, GDP per capita), and subsystems for wars, sanctions, industrial projects, trade, policies/events. Confidence: 0.9
