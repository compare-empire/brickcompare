import test from "node:test";
import assert from "node:assert/strict";
import { legoStubs, stubTheme, stubYear } from "../src/lib/import/lego-stubs";
import type { LegoListing } from "../src/lib/types";

const l = (name: string, theme: string, pieces: number | undefined, availText = "Coming soon on January 1, 2027"): LegoListing => ({
  rrp: 1999, price: 1999, avail: "B_COMING_SOON_AT_DATE", availText, retiringSoon: false, isNew: true, path: "/x", name, theme, pieces,
  img: "https://www.lego.com/cdn/x.png", t: "2026-12-17T00:00:00Z",
});

test("a LEGO.com set Rebrickable lacks gets a stub from LEGO.com's own facts", () => {
  const out = legoStubs(new Set(["75192"]), [{ "42248": l("Ferrari F80 Car", "Technic", 2689), "75192": l("Millennium Falcon", "Star Wars", 7541) }], 2026);
  assert.deepEqual(out, [{ n: "42248", name: "Ferrari F80 Car", year: 2027, theme: "Technic", pieces: 2689, img: "https://www.lego.com/cdn/x.png", fromLego: true }]);
});

test("parts, key chains, motors and the Pick a Brick configurator are never stubs", () => {
  const out = legoStubs(new Set(), [{
    "88011": l("Train Motor", "Powered UP", 7),
    "11993": l("LEGO Create a Minifigure", "Pick A Brick", 1),
    "853946": l("Stormtrooper Key Chain", "Star Wars", undefined),
    "88019": l("LEGO USB Power Adapter", "Powered UP", 1),
    "71054": l("Series 30", "Minifigures", 9),
  }], 2026);
  assert.deepEqual(out.map((s) => s.n), ["71054"], "a minifigure blind bag is a set");
});

test("LEGO.com themes land in the catalogue's themes; the year comes only from LEGO.com's text", () => {
  assert.equal(stubTheme("LEGO Icons"), "Icons");
  assert.equal(stubTheme("NINJAGO"), "Ninjago");
  assert.equal(stubTheme("Creator 3-in-1"), "Creator");
  assert.equal(stubTheme(""), "Other");
  assert.equal(stubTheme("Star Wars"), "Star Wars");
  assert.equal(stubYear("Coming soon on January 1, 2027", 2026), 2027);
  assert.equal(stubYear("Available now", 2026), 2026);
});

test("the first market that names a set gives its facts, once", () => {
  const out = legoStubs(new Set(), [{ "43324": l("Lady and the Tramp", "Disney", 1044) }, { "43324": l("Lady & the Tramp", "Disney", 1044) }], 2026);
  assert.equal(out.length, 1);
  assert.equal(out[0].name, "Lady and the Tramp");
});
