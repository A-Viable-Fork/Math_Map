// Role: regression checks for map entry identifiers.
import assert from "node:assert/strict";
import test from "node:test";
import { domainOf } from "./mathmap.mjs";

test("entry domains use the complete prefix before the hyphen", () => {
  assert.equal(domainOf("D10-X01"), "D10");
  assert.equal(domainOf("D1-001"), "D1");
});
