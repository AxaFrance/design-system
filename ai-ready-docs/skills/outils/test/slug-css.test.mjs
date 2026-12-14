import assert from "node:assert/strict";
import { test } from "node:test";
import { couleursProches, decouper, dimensionsProches, estVarSeule, etendrePaire, etendreRaccourci, lireCouleur, lirePx, lireVar } from "../lib/css.mjs";
import { nettoyerNom, ordreCles, slugVariante } from "../lib/slug.mjs";
import { json } from "./aide.mjs";

test("slug : ordre des props puis des autres clés, nettoyé", () => {
  assert.equal(slugVariante({ breakpoint: "0", state: "default", size: "a b" }, ["state", "size"]), "state=default,size=a_b,breakpoint=0");
  assert.equal(nettoyerNom("a/b:c"), "a_b_c");
});

test("slug : ordre des clés d'une fiche", () => {
  assert.deepEqual(ordreCles(json("button-reduit.json")).slice(0, 3), ["state", "disabled", "loading"]);
  assert.ok(ordreCles(json("button-reduit.json")).includes("breakpoint"));
});

test("découpage des raccourcis en tenant compte des parenthèses", () => {
  assert.deepEqual(decouper("var(--a, 1px 2px) var(--b)"), ["var(--a, 1px 2px)", "var(--b)"]);
  assert.deepEqual(decouper("calc(1px + 2px) 3px"), ["calc(1px + 2px)", "3px"]);
  assert.deepEqual(decouper("a, b(c, d), e", ","), ["a", "b(c, d)", "e"]);
});

test("raccourcis à 1, 2, 3 et 4 valeurs", () => {
  assert.deepEqual(etendreRaccourci(["1"]), ["1", "1", "1", "1"]);
  assert.deepEqual(etendreRaccourci(["1", "2"]), ["1", "2", "1", "2"]);
  assert.deepEqual(etendreRaccourci(["1", "2", "3"]), ["1", "2", "3", "2"]);
  assert.deepEqual(etendreRaccourci(["1", "2", "3", "4"]), ["1", "2", "3", "4"]);
  assert.deepEqual(etendrePaire(["8px"]), ["8px", "8px"]);
});

test("var() : lecture et var seule", () => {
  assert.deepEqual(lireVar("calc(var(--a) * 2)"), { nom: "--a", repli: null });
  assert.equal(lireVar("var(--a, 3px)").repli, "3px");
  assert.ok(estVarSeule("var(--a, var(--b))"));
  assert.ok(!estVarSeule("var(--a) var(--b)"));
});

test("couleurs : formats et tolérance", () => {
  assert.deepEqual(lireCouleur("rgb(0, 0, 143)"), { r: 0, g: 0, b: 143, a: 1 });
  assert.equal(lireCouleur("rgba(0, 0, 0, 0)").a, 0);
  assert.deepEqual(lireCouleur("#00008f"), { r: 0, g: 0, b: 143, a: 1 });
  assert.equal(lireCouleur("pas une couleur"), null);
  assert.ok(couleursProches({ r: 0, g: 0, b: 143, a: 1 }, { r: 1, g: 0, b: 142, a: 1 }));
  assert.ok(!couleursProches({ r: 0, g: 0, b: 143, a: 1 }, { r: 0, g: 0, b: 145, a: 1 }));
  assert.ok(!couleursProches({ r: 0, g: 0, b: 0, a: 1 }, { r: 0, g: 0, b: 0, a: 0.5 }));
});

test("dimensions : px, rem et tolérance de 0,5 px", () => {
  assert.equal(lirePx("12px"), 12);
  assert.equal(lirePx("1.5rem"), 24);
  assert.equal(lirePx("auto"), null);
  assert.ok(dimensionsProches(12, 12.4));
  assert.ok(!dimensionsProches(12, 12.6));
});
