import assert from "node:assert/strict";
import { test } from "node:test";
import { validerCorrespondance } from "../lib/correspondance.mjs";
import { tailleRendue } from "../lib/mesure.mjs";
import { argsADifferer, memesArgs } from "../lib/storybook.mjs";

test("taille rendue : la marge intérieure et la bordure s'ajoutent en content-box", () => {
  const calcule = { width: "36px", height: "20px", "min-width": "0px", "max-width": "none", "background-color": "rgb(0, 0, 0)" };
  const cadre = { boxSizing: "content-box", horizontal: 4, vertical: 4 };
  assert.deepEqual(tailleRendue(calcule, cadre), { width: "40px", height: "24px", "min-width": "0px", "max-width": "none", "background-color": "rgb(0, 0, 0)" });
});

test("taille rendue : border-box ou cadre absent, rien ne change", () => {
  const calcule = { width: "40px", height: "24px" };
  assert.deepEqual(tailleRendue(calcule, { boxSizing: "border-box", horizontal: 4, vertical: 4 }), calcule);
  assert.deepEqual(tailleRendue(calcule, undefined), calcule);
});

test("args : seuls ceux qui diffèrent des args initiaux partent vers Storybook", () => {
  assert.deepEqual(argsADifferer({ checked: true, disabled: false }, { disabled: false }), { checked: true });
  assert.deepEqual(argsADifferer({}, { disabled: false }), {});
  assert.equal(memesArgs({ a: 1, b: 2 }, { b: 2, a: 1 }), true);
  assert.equal(memesArgs({ checked: true }, {}), false);
});

test("correspondance : cibleEtat est un sélecteur en texte", () => {
  const base = { story: "s", calques: { root: ".x" } };
  assert.deepEqual(validerCorrespondance({ ...base, cibleEtat: ".x__input" }), []);
  assert.match(validerCorrespondance({ ...base, cibleEtat: 3 }).join(), /cibleEtat/);
  assert.match(validerCorrespondance({ ...base, cibleEtat: "" }).join(), /cibleEtat/);
});
