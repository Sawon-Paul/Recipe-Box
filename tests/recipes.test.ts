import test from "node:test";
import assert from "node:assert/strict";
import { aisleFor, combineItems, minutesFrom, parseIngredient, parseQty, scaleQty, stepsFrom, timerFrom } from "../src/lib/recipes.ts";

test("reads cooking times", () => {
  assert.equal(minutesFrom("1 h 30 min"), 90); assert.equal(minutesFrom("1.5 hours"), 90);
  assert.equal(minutesFrom("45"), 45); assert.equal(minutesFrom(null), 0);
});
test("reads and scales amounts", () => {
  assert.equal(parseQty("1 1/2"), 1.5); assert.equal(parseQty("1½"), 1.5); assert.equal(parseQty("a pinch"), null);
  assert.equal(scaleQty("1/2", 2), "1"); assert.equal(scaleQty("1", 1.5), "1½"); assert.equal(scaleQty("some", 3), "some");
});
test("splits pasted ingredients", () => {
  assert.deepEqual(parseIngredient("- 1 1/2 cups flour"), { qty: "1 1/2", unit: "cups", name: "flour" });
  assert.deepEqual(parseIngredient("2 eggs"), { qty: "2", unit: "", name: "eggs" });
  assert.deepEqual(parseIngredient("3 large garlic bulbs"), { qty: "3", unit: "", name: "large garlic bulbs" });
  assert.deepEqual(parseIngredient("Salt to taste"), { qty: "", unit: "", name: "Salt to taste" });
});
test("splits steps and finds timers", () => {
  assert.deepEqual(stepsFrom("1. Chop.\n2) Fry for 5 minutes.\n\nServe."), ["Chop.", "Fry for 5 minutes.", "Serve."]);
  assert.equal(timerFrom("Simmer for 10-12 minutes"), 720); assert.equal(timerFrom("Serve with 2 lemons"), null);
});
test("sorts into aisles", () => {
  assert.equal(aisleFor("black pepper"), "Pantry Staples"); assert.equal(aisleFor("Red onion"), "Produce"); assert.equal(aisleFor("foil"), "Other");
});
test("adds up matching list items but keeps every id", () => {
  const item = (id: string, name: string, is_checked = false) => ({ id, name, category: "Other", is_checked });
  const out = combineItems([item("a", "1 cup rice", true), item("b", "2 cups rice"), item("c", "salt"), item("d", "200 g rice")]);
  assert.equal(out.length, 3);
  assert.equal(out[0].label, "3 cups rice"); assert.deepEqual(out[0].ids, ["a", "b"]); assert.equal(out[0].checked, false);
});
