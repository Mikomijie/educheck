import assert from "node:assert/strict";
import test from "node:test";
import { ConversationMemory } from "../src/memory/conversation-memory.js";
import { SessionMemory } from "../src/memory/session-memory.js";

test("conversation memory removes oldest turns after the configured bound", () => {
    const memory = new ConversationMemory(2);
    memory.add({ role: "user", content: "first" });
    memory.add({ role: "assistant", content: "second" });
    memory.add({ role: "user", content: "third" });
    assert.deepEqual(memory.getRecent().map((turn) => turn.content), ["second", "third"]);
});

test("current UI country and year override remembered selections", () => {
    const memory = new SessionMemory();
    memory.update({ selectedCountryCode: "TESTLAND-A", selectedYear: 2020 });
    const resolved = memory.resolve({ selectedCountryCode: "TESTLAND-B", selectedYear: 2022 });
    assert.deepEqual(
      { selectedCountryCode: resolved.selectedCountryCode, selectedYear: resolved.selectedYear },
      { selectedCountryCode: "TESTLAND-B", selectedYear: 2022 },
    );
});

test("explicit UI clear does not restore remembered selection", () => {
    const memory = new SessionMemory();
    memory.update({ selectedCountryCode: "TESTLAND-A" });
    assert.equal(memory.resolve({ selectedCountryCode: null }).selectedCountryCode, null);
});

test("undefined UI fields do not overwrite remembered state", () => {
    const memory = new SessionMemory();
    memory.update({ selectedCountryCode: "TESTLAND-A", selectedYear: 2022 });
    const resolved = memory.resolve({ selectedCountryCode: undefined, selectedYear: undefined });
    assert.equal(resolved.selectedCountryCode, "TESTLAND-A");
    assert.equal(resolved.selectedYear, 2022);
});
