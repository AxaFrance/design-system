import assert from "node:assert/strict";
import { test } from "node:test";
import { classerBordure, construireCouches, declaration, piecePour, suivreChaine } from "../lib/cascade.mjs";
import { construireTokens } from "../lib/tokens.mjs";
import { comparerLigne, lignesAttendues, lireOmbre, sourceBordure } from "../lib/valeurs.mjs";
import { json } from "./aide.mjs";

const prop = (name, value, extra = {}) => ({ name, value, text: `${name}: ${value}`, ...extra });
const regle = (sel, ...props) => ({ rule: { origin: "regular", selectorList: { text: sel }, style: { cssProperties: props } } });
const matched = {
  matchedCSSRules: [
    regle(".b", prop("background-color", "var(--bg)"), prop("padding", "var(--pad)"), prop("gap", "var(--rem-12)"), prop("border", "0")),
    regle(".b:hover", prop("--bg", "var(--blue-1200)")),
    regle(".b", prop("color", "red", { important: true })),
    regle(".b.x", prop("color", "blue")),
  ],
  inlineStyle: { cssProperties: [] },
  inherited: [{ matchedCSSRules: [regle(":root", prop("--bg", "var(--blue-1000)"), prop("--blue-1000", "#00008f"), prop("--blue-1200", "#000070"), prop("--pad", "var(--rem-12) var(--rem-24)"), prop("--rem-12", "calc(0.75 * var(--fs))"), prop("--rem-24", "1.5rem"), prop("font-size", "18px"))] }],
};
const couches = construireCouches(matched);

test("cascade : la dernière règle gagne, !important l'emporte, l'héritage sert aux propriétés héritées", () => {
  assert.equal(declaration(couches, "color").piece, "red");
  assert.equal(declaration(couches, "font-size"), null);
  assert.equal(declaration(couches, "font-size", { herite: true }).piece, "18px");
});

test("chaîne de var() jusqu'à la dernière variable, la règle de survol l'emporte", () => {
  const c = suivreChaine(declaration(couches, "background-color").piece, couches);
  assert.deepEqual(c.variables, ["--bg", "--blue-1200"]);
  assert.equal(c.finale, "#000070");
  const nu = suivreChaine("12px", couches);
  assert.deepEqual(nu.variables, []);
});

test("une variable dont la valeur est un calcul termine la chaîne", () => {
  const c = suivreChaine("var(--rem-12)", couches);
  assert.deepEqual(c.variables, ["--rem-12"]);
  assert.equal(c.composite, false);
  assert.equal(suivreChaine("calc(var(--a) * 2)", couches).composite, true);
});

test("raccourcis : padding à travers une variable à deux valeurs, gap, border", () => {
  assert.equal(declaration(couches, "padding-top").piece, "var(--rem-12)");
  assert.equal(declaration(couches, "padding-left").piece, "var(--rem-24)");
  assert.equal(declaration(couches, "row-gap").piece, "var(--rem-12)");
  assert.equal(piecePour({ nom: "padding", valeur: "1px 2px 3px" }, "padding-left"), "2px");
  assert.equal(piecePour({ nom: "border-radius", valeur: "1px 2px / 3px" }, "border-top-right-radius"), "2px");
  assert.equal(piecePour({ nom: "border", valeur: "1px solid var(--c)" }, "border-top-width"), "1px");
  assert.equal(piecePour({ nom: "border", valeur: "1px solid #fff" }, "border-left-color"), "#fff");
  assert.equal(piecePour({ nom: "border-top", valeur: "1px solid #fff" }, "border-left-width"), undefined);
  assert.equal(piecePour({ nom: "outline", valeur: "2px solid red" }, "outline-style"), "solid");
  assert.deepEqual(classerBordure(["solid", "var(--w)", "var(--c)"], (m) => (m === "var(--w)" ? "2px" : m === "var(--c)" ? "#fff" : m)), { style: "solid", width: "var(--w)", color: "var(--c)" });
});

const { tokens } = construireTokens(json("resolver-reduit.json"), "prospect-desktop");
const mesure = (calcule, decl = {}) => ({ existe: true, largeur: 100, hauteur: 48, calcule, decl });
const ligne = (propriete, valeur, extra = {}) => lignesAttendues("root", { [propriete]: valeur }, tokens, extra)[0];

test("statuts : ok, valeur, token, valeur-en-dur", () => {
  const l = ligne("background", { token: "color/blue/700" });
  const decl = (v) => ({ "background-color": { piece: `var(${v[0]})`, variables: v } });
  assert.equal(comparerLigne(l, mesure({ "background-color": "rgb(0, 0, 143)" }, decl(["--color-blue-700"]))).statut, "ok");
  assert.equal(comparerLigne(l, mesure({ "background-color": "rgb(0, 0, 143)" }, decl(["--btn", "--blue-1000"]))).statut, "token");
  assert.equal(comparerLigne(l, mesure({ "background-color": "rgb(0, 0, 143)" }, { "background-color": { piece: "#00008f", variables: [] } })).statut, "valeur-en-dur");
  const ko = comparerLigne(l, mesure({ "background-color": "rgb(0, 0, 112)" }, decl(["--blue-1200"])));
  assert.equal(ko.statut, "valeur");
  assert.equal(ko.variableCode, "--blue-1200");
  assert.equal(ko.valeurAttendue, "#00008F");
});

test("statuts : valeur brute, calque absent, calque masqué, effets", () => {
  assert.equal(comparerLigne(ligne("gap", { raw: 0 }), mesure({})).statut, "non-controle");
  assert.equal(comparerLigne(ligne("background", { token: "color/white" }), null).statut, "non-controle");
  const absent = comparerLigne(ligne("background", { token: "color/white" }), { existe: false, masque: true, selecteur: "x" });
  assert.match(absent.note, /masqué/);
  assert.equal(lignesAttendues("root", { effects: [{ type: "shadow" }] }, tokens)[0].nonControle.includes("Effets"), true);
});

test("valeur brute en pixels : comparée au CSS, sauf pour une taille de calque", () => {
  const l = ligne("padding", { top: { raw: 0 } });
  assert.equal(comparerLigne(l, mesure({ "padding-top": "2px" })).statut, "valeur");
  assert.equal(comparerLigne(l, mesure({ "padding-top": "0px" })).statut, "ok");
  assert.equal(comparerLigne(ligne("gap", { raw: 8 }), mesure({ "column-gap": "8px" })).statut, "ok");
  const taille = lignesAttendues("root", { layout: { width: { raw: 328 } } }, tokens)[0];
  assert.equal(taille.nonControle, "Valeur brute dans Figma.");
});

test("dimensions : padding par côté, gap selon la direction, pilule, layout", () => {
  const p = lignesAttendues("root", { padding: { top: { token: "spacing/12" }, left: { token: "spacing/24" } } }, tokens);
  assert.deepEqual(p.map((x) => x.sous), ["padding-top", "padding-left"]);
  assert.equal(comparerLigne(p[0], mesure({ "padding-top": "12.3px" })).statut, "valeur-en-dur");
  assert.equal(comparerLigne(p[0], mesure({ "padding-top": "13px" })).statut, "valeur");
  assert.equal(ligne("gap", { token: "spacing/12" }, { directionGap: "column" }).propCss, "row-gap");
  assert.equal(ligne("gap", { token: "spacing/12" }, { directionGap: "row" }).propCss, "column-gap");
  const r = lignesAttendues("root", { radius: { token: "border/radius/full" } }, tokens);
  assert.equal(r.length, 4);
  assert.equal(comparerLigne(r[0], mesure({ "border-top-left-radius": "32px" })).statut, "valeur-en-dur");
  assert.equal(comparerLigne(r[0], mesure({ "border-top-left-radius": "4px" })).statut, "valeur");
  const h = lignesAttendues("root", { layout: { minHeight: { token: "size/48" }, width: { raw: 100 }, sizingH: "fill" } }, tokens);
  assert.deepEqual(h.map((x) => x.propriete), ["layout.minHeight", "layout.width", "layout.sizingH"]);
});

test("typographie : contexte mobile et police", () => {
  const mobile = construireTokens(json("resolver-reduit.json"), "prospect-mobile").tokens;
  const l = lignesAttendues("label", { textStyle: "label/1/semibold" }, mobile);
  const taille = l.find((x) => x.sous === "font-size");
  assert.equal(taille.attendu.px, 16);
  assert.equal(comparerLigne(taille, mesure({ "font-size": "16px" }, { "font-size": { piece: "var(--label-1-semibold-font-size)", variables: ["--label-1-semibold-font-size"] } })).statut, "ok");
  const famille = l.find((x) => x.sous === "font-family");
  assert.equal(comparerLigne(famille, mesure({ "font-family": '"Source Sans Pro", arial, sans-serif' }, {})).statut, "valeur-en-dur");
});

test("bordure : border, outline puis box-shadow, sinon valeur", () => {
  const zero = { "border-top-width": "0px", "border-top-style": "none", "border-right-width": "0px", "border-bottom-width": "0px", "border-left-width": "0px", "outline-style": "none", "outline-width": "0px", "box-shadow": "none" };
  assert.equal(sourceBordure(zero), null);
  assert.equal(sourceBordure({ ...zero, "outline-style": "solid", "outline-width": "2px", "outline-color": "rgb(0, 0, 0)" }).type, "outline");
  assert.equal(sourceBordure({ ...zero, "box-shadow": "rgb(0, 0, 143) 0px 0px 0px 2px" }).type, "box-shadow");
  assert.deepEqual(lireOmbre("rgba(51, 51, 51, 0.25) 0px 0px 8px 0px"), { couleur: "rgba(51, 51, 51, 0.25)", etalement: 0 });
  const w = lignesAttendues("focus-ring", { strokeWeight: { token: "border/width/1" } }, tokens)[0];
  assert.equal(comparerLigne(w, mesure(zero)).statut, "valeur");
  const ok = comparerLigne(w, mesure({ ...zero, "border-top-width": "1px", "border-top-style": "solid" }, { "border-top-width": { piece: "var(--border-width-1)", variables: ["--border-width-1"] } }));
  assert.equal(ok.statut, "ok");
});
