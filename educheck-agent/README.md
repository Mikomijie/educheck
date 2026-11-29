# EduCheck Intelligence Agent

The EduCheck Intelligence Agent is a provider-agnostic TypeScript engine that explains structured education evidence for the main EduCheck application. It is not a second website, chatbot UI, or prediction engine.

The application calculates and owns current UI state and numerical predictions. Internal tools retrieve application evidence. Bounded memory remembers conversational context without overriding UI state. Local RAG retrieves methodological documentation. An injected explanation provider may phrase grounded responses; runtime schemas and guardrails validate its structured output. Human decision-makers retain final responsibility.

## Setup

```bash
npm install
npm run typecheck
npm test
```

The `mockProvider` uses fictional `TESTLAND-A`, `TESTLAND-B`, and `TESTLAND-C` examples. Every fixture is synthetic and is not for production display. External providers are deliberately unconfigured unless an approved adapter is injected.

## Connect the main application

Start with [docs/INTEGRATION.md](./docs/INTEGRATION.md) for request/response shapes, ownership boundaries, mock-tool replacement, UI state handoff, error handling, and missing-data behavior.

See [docs/TOOLING.md](./docs/TOOLING.md), [docs/MEMORY.md](./docs/MEMORY.md), and [docs/SAFETY.md](./docs/SAFETY.md) for retrieval order and guardrails.

## Architecture

- `src/tools/`: typed internal application adapters.
- `src/external/`: controlled World Bank, IMF, and trusted-web adapter contracts.
- `src/rag/` and `src/knowledge/`: local lexical retrieval and trusted project documentation.
- `src/memory/`: bounded conversation memory, UI-overridable session context, and future durable-store interface.
- `src/agent.ts`: orchestrates tools, retrieval, knowledge, explanation provider, and validated structured output.
