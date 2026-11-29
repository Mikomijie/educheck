# Tooling and external retrieval

Internal application tools are the authoritative path for EduCheck state. Retrieval order is:

1. Read the selected country/year from the current UI request.
2. Query EduCheck internal data.
3. If the requested indicator is absent, query an approved provider adapter (World Bank, then IMF).
4. Use a configured trusted-search adapter only as a last resort.
5. Return unavailable when no acceptable value is found.

The language model never guesses a missing value. Provider adapters are typed interfaces and return `not_configured` until a real approved integration is injected. No API URL, key, or live provider response is fabricated here.

`source-validator.ts` validates the result schema, matches declared provenance to the adapter, and checks supplied provider URLs against approved provider domains. Trusted web retrieval must return `unknown` provenance and is unavailable without an explicitly configured trusted service. Do not treat arbitrary browsing as a provider.

Application-owned predictions, scenarios, and similarity rankings are not external retrieval tasks. They are returned by internal deterministic tools and only explained by the agent.

To connect a provider tomorrow, implement its adapter interface, set secrets only in the server environment, retain provider metadata and observation years, and add tests for the provider's actual result format and provenance.
