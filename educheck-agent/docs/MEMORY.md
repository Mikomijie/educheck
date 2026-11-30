# Memory

## Conversation memory

`ConversationMemory` stores a bounded FIFO list of user/assistant turns. Its default maximum is 12; choose a different positive maximum when constructing it. Old turns are removed as new turns arrive, so session context cannot grow indefinitely.

## Session memory

`SessionMemory` stores selected country code/name, selected year, current goal, active scenario, and comparison country. The app should send current UI state on each request. Current request fields override remembered values, and explicit `null` clears remembered values. Memory must never silently change the globe selection or year filter.

## Future long-term memory

`LongTermMemory` is only an interface. No database or durable store is required for this MVP. A future Redis or equivalent adapter should define expiry, tenant/session isolation, consent, deletion, and data-minimization policies before storing anything. Do not store sensitive inferred attributes, fabricated statistics, or AI conclusions as facts.
