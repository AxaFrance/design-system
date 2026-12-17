import assert from "node:assert/strict";
import { test } from "node:test";
import { contexteVariante, couvertureVariante, encoderArgs, reglesApplicables, validerCorrespondance, verifierNoms } from "../lib/correspondance.mjs";
import { json } from "./aide.mjs";

const fiche = json("button-reduit.json");
const corr = json("button-correspondance.json");
const sb = json("button-storybook.json");
const argTypes = { "components-button--playground": sb.stories[0].argTypes };
const base = { state: "default", disabled: "false", loading: "false", hierarchy: "primary", colorScheme: "default", size: "large", iconOnly: "false", breakpoint: "0" };

test("validation : un fichier correct passe, les erreurs sont en français", () => {
  assert.deepEqual(validerCorrespondance(corr), []);
  const e = validerCorrespondance({ args: [], calques: {}, regles: [{ quand: { a: true } }, { quand: { a: "1" } }] });
  assert.ok(e.some((m) => m.includes("`story` est obligatoire")));
  assert.ok(e.some((m) => m.includes("`calques.root` est obligatoire")));
  assert.ok(e.some((m) => m.includes("entre guillemets")));
  assert.ok(e.some((m) => m.includes("ne fait rien")));
});

test("règles : appariement par valeur simple ou liste, fusion dans l'ordre", () => {
  const c = { story: "s", calques: { root: "a" }, args: { x: 1 }, regles: [
    { quand: { size: ["small", "large"] }, args: { x: 2, y: 1 } },
    { quand: { size: "large", state: "hover" }, args: { y: 2 }, etat: "hover" },
    { quand: { size: "medium" }, args: { z: 1 } },
  ] };
  assert.equal(reglesApplicables(c, { size: "large", state: "hover" }).length, 2);
  const ctx = contexteVariante(c, { size: "large", state: "hover" });
  assert.deepEqual(ctx.args, { x: 2, y: 2 });
  assert.equal(ctx.etat, "hover");
  assert.equal(ctx.largeur, 1280);
});

test("contexte d'une variante du Button", () => {
  const ctx = contexteVariante(corr, { ...base, colorScheme: "business", state: "press", breakpoint: "0" });
  assert.deepEqual(ctx.args, { children: "Label", variant: "primary-business" });
  assert.equal(ctx.etat, "active");
  assert.equal(ctx.largeur, 375);
});

test("couverture : couverte, absente, non couverte", () => {
  assert.equal(couvertureVariante(fiche, corr, base).statut, "couverte");
  assert.equal(couvertureVariante(fiche, corr, { ...base, hierarchy: "tertiary", colorScheme: "inverse" }).statut, "absente");
  const non = couvertureVariante(fiche, corr, { ...base, hierarchy: "secondary", colorScheme: "business" });
  assert.equal(non.statut, "non-couverte");
  assert.match(non.raison, /hierarchy=secondary/);
  assert.equal(couvertureVariante(fiche, corr, { ...base, iconOnly: "true" }).statut, "absente");
});

test("noms : propriétés, valeurs d'args et arguments sans équivalent", () => {
  const r = verifierNoms(fiche, corr, argTypes);
  const par = (n) => r.lignes.find((l) => l.type === "propriete" && l.figma === n);
  assert.equal(par("hierarchy").statut, "ok");
  // disabled est un attribut HTML que le composant transmet, même absent des argTypes de Storybook.
  assert.equal(par("disabled").statut, "ok");
  assert.match(par("disabled").detail, /Attribut HTML/);
  // Une prop propre au composant, absente des argTypes, reste signalée.
  const inconnue = verifierNoms(fiche, { ...corr, props: { ...corr.props, hierarchy: "niveau" } }, argTypes);
  assert.equal(inconnue.lignes.find((l) => l.type === "propriete" && l.figma === "hierarchy").statut, "absent-du-code");
  assert.equal(par("size").statut, "sans-equivalent");
  const mauvais = verifierNoms(fiche, { ...corr, regles: [{ quand: { hierarchy: "primary" }, args: { variant: "inconnu" } }] }, argTypes);
  assert.ok(mauvais.lignes.some((l) => l.type === "valeur" && l.statut === "absent-du-code" && l.detail.includes("Valeurs possibles")));
  const sans = verifierNoms(fiche, { ...corr, props: {}, regles: [], args: {} }, argTypes);
  assert.ok(sans.sansFigma.includes("variant"));
  assert.ok(!verifierNoms(fiche, { ...corr, argsIgnores: ["onClick", "variant"] }, argTypes).sansFigma.includes("onClick"));
});

test("encodage des args pour l'URL Storybook", () => {
  assert.deepEqual(encoderArgs({ a: "x y", b: true, c: false, d: 3, e: null }), { chaine: "a:x+y;b:!true;c:!false;d:3;e:!null", ignores: [] });
  assert.deepEqual(encoderArgs({ a: "é!" }).ignores, ["a"]);
  assert.equal(encoderArgs({ o: { k: 1 }, l: ["a", "b"] }).chaine, "o.k:1;l[0]:a;l[1]:b");
});
