import assert from "node:assert/strict";
import test from "node:test";
import { getCountryProfile } from "../src/tools/country-profile.js";
import { mockProvider } from "../src/tools/mock-provider.js";

test("internal tool adapter validates requests before calling the replaceable provider", async () => {
  await assert.rejects(getCountryProfile(mockProvider, { code: "", year: 2022 }));
});

test("unknown country returns no profile rather than a fabricated one", async () => {
  assert.equal(await getCountryProfile(mockProvider, { code: "UNKNOWN", year: 2022 }), null);
});
