import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createBlankWedding,
  createDemoWedding,
  normalizeWeddingData,
  scopeWeddingData,
  seatingPlan,
  weddingBudget,
  weddingCounts,
} from "./demo.ts";
import { WEDDING_TEMPLATES } from "./templates.ts";

describe("AIME Wedding domain", () => {
  it("exposes eight distinct, stable editorial collections", () => {
    assert.deepEqual(WEDDING_TEMPLATES.map((template) => template.slug), [
      "eternite", "dolce-vita", "botanique", "riviera", "minuit", "poesie", "studio", "disco",
    ]);
    assert.equal(new Set(WEDDING_TEMPLATES.map((template) => template.name)).size, 8);
    assert.ok(WEDDING_TEMPLATES.every((template) => template.published));
  });

  it("keeps one shared dataset when the collection changes", () => {
    const demo = createDemoWedding();
    const next = normalizeWeddingData({ ...demo, template: "disco", accent: "#ed67b3" }, demo);
    assert.equal(next.template, "disco");
    assert.equal(next.accent, "#ed67b3");
    assert.deepEqual(next.guests, demo.guests);
    assert.deepEqual(next.profile, demo.profile);
  });

  it("normalizes untrusted input without accepting an unknown collection or accent", () => {
    const demo = createDemoWedding();
    const next = normalizeWeddingData({ ...demo, template: "unknown", accent: "red", extra: "discard" }, demo);
    assert.equal(next.template, "eternite");
    assert.equal(next.accent, undefined);
    assert.equal("extra" in next, false);
  });

  it("derives counts and the forecast from the same records", () => {
    const demo = createDemoWedding();
    const counts = weddingCounts(demo);
    const budget = weddingBudget(demo);
    assert.equal(counts.invited, demo.guests.reduce((sum, guest) => sum + guest.count, 0));
    assert.equal(counts.confirmed, demo.guests.reduce((sum, guest) => sum + guest.confirmed, 0));
    assert.equal(counts.pending, counts.invited - counts.confirmed - counts.declined);
    assert.equal(budget.committed, demo.vendors.reduce((sum, vendor) => sum + vendor.amount, 0));
    assert.equal(budget.forecast, budget.committed + counts.confirmed * 85);
  });

  it("creates a blank wedding without copying demo people or vendors", () => {
    const blank = createBlankWedding("botanique");
    assert.equal(blank.template, "botanique");
    assert.equal(blank.profile.first, "");
    assert.equal(blank.profile.second, "");
    assert.deepEqual(blank.guests, []);
    assert.deepEqual(blank.vendors, []);
  });

  it("projects each private role without exposing contact details or unrelated work", () => {
    const demo = createDemoWedding();
    const original = JSON.stringify(demo);
    const couple = scopeWeddingData(demo, "couple");
    assert.deepEqual(couple, demo);
    assert.notEqual(couple, demo);

    const organizer = scopeWeddingData(demo, "organizer");
    assert.equal(organizer.guests.length, demo.guests.length);
    assert.ok(organizer.guests.every((guest) => guest.email === "" && guest.notes === ""));
    assert.ok(organizer.vendors.every((vendor) => vendor.contact === ""));

    const vendor = scopeWeddingData(demo, "vendor", "traiteur");
    assert.ok(vendor.vendors.every((item) => item.id === "traiteur"));
    assert.ok(vendor.events.every((event) => !event.vendorId || event.vendorId === "traiteur"));
    assert.equal(vendor.profile.budget, 0);

    const witness = scopeWeddingData(demo, "witness");
    assert.deepEqual(witness.guests, []);
    assert.equal(witness.profile.budget, 0);
    assert.ok(witness.events.every((event) => event.lane !== "Coulisses"));
    const guest = scopeWeddingData(demo, "guest");
    assert.deepEqual(guest.guests, []);
    assert.deepEqual(guest.documents, []);
    assert.equal(JSON.stringify(demo), original);
  });

  it("keeps seating within the configured table capacity", () => {
    const demo = createDemoWedding();
    demo.profile.tableSize = 4;
    for (const table of seatingPlan(demo)) assert.ok(table.seats.length <= 4);
  });
});
