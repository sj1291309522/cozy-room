import test from "node:test";
import assert from "node:assert/strict";
import {
  item,
  catalog,
  template,
  settle,
  change,
  place,
  free,
} from "../src/layout.mjs";
test("all templates and catalogue entries fit", () => {
  assert.equal(Object.keys(catalog).length, 30);
  for (let t = 0; t < 3; t++) {
    const { items } = template(t);
    assert.deepEqual(settle(items), items);
  }
  for (const k of Object.keys(catalog)) assert.ok(free(item(k, 0, 0), []));
});
test("wall snapping, overlap and boundaries", () => {
  const chair = item("chair", -2.25, 0);
  assert.equal(place(chair, []).x, -2.34);
  assert.equal(place(item("chair", 3, 0), []), null);
  assert.equal(place(item("chair", 0, 0), [item("bed", 0, 0)]), null);
  assert.ok(place(item("chair", 0, 0), [item("rug", 0, 0)]));
});
test("on-table placement and moving with support", () => {
  const table = item("desk", 0, 0),
    cup = item("mug", 0.5, 0);
  const items = settle([cup, table]);
  assert.equal(items[1].y, 1.08);
  const next = change(items, { ...table, x: 1, r: 1 });
  assert.equal(next[1].x, 1);
  assert.equal(next[1].z, -0.5);
  assert.equal(settle(next.slice(1))[0].y, 0);
  assert.equal(place(item("mug", 1, 0), [table]), null);
});
test("rotation cannot cross wall", () => {
  const sofa = item("sofa", 0, -2.3);
  assert.equal(change([sofa], { ...sofa, r: 1 }), null);
});
