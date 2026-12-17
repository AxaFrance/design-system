import assert from "node:assert/strict";
import { test } from "node:test";
import { calquesPresents, fusionner, lireFiltre, nomCalqueArbre, passeLeFiltre, resoudreStyles } from "../lib/fiche.mjs";
import { construireTokens, contexteTypographie, nomCssFigma, resoudreTextStyle, resoudreToken } from "../lib/tokens.mjs";
import { json } from "./aide.mjs";

const button = json("button-reduit.json");
const base = { state: "default", disabled: "false", loading: "false", hierarchy: "primary", colorScheme: "default", size: "large", iconOnly: "false", breakpoint: "0" };

test("fusion : null retire, une valeur reliée se remplace en entier", () => {
  assert.deepEqual(fusionner({ a: { token: "x" }, b: 1 }, { a: { raw: 0 }, b: null }), { a: { raw: 0 } });
  assert.deepEqual(fusionner({ l: { x: 1, y: 2 } }, { l: { y: 3 } }), { l: { x: 1, y: 3 } });
});

test("styles : défaut puis surcharge qui correspond, avec liste et breakpoint", () => {
  const s = resoudreStyles(button, base);
  assert.equal(s.calques.root.background.token, "color/blue/700");
  assert.equal(s.modes.Typography, "prospect-mobile");
  const hover = resoudreStyles(button, { ...base, state: "hover" });
  assert.equal(hover.calques.root.background.token, "color/blue/800");
  const disabled = resoudreStyles(button, { ...base, disabled: "true" });
  assert.equal(disabled.calques.label.textColor.token, "color/gray/400");
  const f = { styles: { default: { when: {}, root: { a: { raw: 1 } } }, overrides: [{ when: { s: ["x", "y"] }, styles: { root: { a: { raw: 2 } } } }, { when: { breakpoint: "1024" }, styles: { root: { b: { raw: 3 } } } }] } };
  assert.equal(resoudreStyles(f, { s: "y", breakpoint: "1024" }).calques.root.a.raw, 2);
  assert.equal(resoudreStyles(f, { s: "z", breakpoint: "1280" }).calques.root.b.raw, 3);
  assert.equal(resoudreStyles(f, { s: "z", breakpoint: "0" }).calques.root.b, undefined);
});

test("arbre : calques présents et masqués", () => {
  const p = calquesPresents(button, base);
  assert.equal(p.get("left-icon").masque, true);
  assert.ok(p.has("label"));
  assert.equal(nomCalqueArbre("left-icon/vector", p), "left-icon");
  assert.equal(nomCalqueArbre("content-1", new Set(["content"]) ), "content");
});

test("filtre : lecture et application", () => {
  const f = lireFiltre("hierarchy=primary,state=default|hover");
  assert.ok(passeLeFiltre({ hierarchy: "primary", state: "hover" }, f));
  assert.ok(!passeLeFiltre({ hierarchy: "secondary", state: "hover" }, f));
  assert.throws(() => lireFiltre("oups"), /Filtre invalide/);
});

test("tokens : couleur, dimension, alias et nom CSS", () => {
  const r = json("resolver-reduit.json");
  const { tokens } = construireTokens(r);
  const c = resoudreToken(tokens, "color/blue/700");
  assert.deepEqual([c.rgba.r, c.rgba.g, c.rgba.b], [0, 0, 143]);
  assert.deepEqual(c.nomsCss, ["--color-blue-700"]);
  assert.equal(resoudreToken(tokens, "color/blue/700", 0.2).rgba.a, 0.2);
  assert.equal(resoudreToken(tokens, "spacing/12").px, 12);
  assert.equal(resoudreToken(tokens, "icon/size/medium").px, 32, "alias vers size.32");
  assert.deepEqual(resoudreToken(tokens, "icon/size/medium").nomsCss, ["--icon-size-medium", "--size-32"]);
  assert.equal(resoudreToken(tokens, "color/inconnu"), null);
  assert.equal(nomCssFigma("color/gray/200"), "--color-gray-200");
});

test("typographie : contexte desktop et mobile", () => {
  const r = json("resolver-reduit.json");
  const desktop = resoudreTextStyle(construireTokens(r, "prospect-desktop").tokens, "label/1/semibold");
  const mobile = resoudreTextStyle(construireTokens(r, "prospect-mobile").tokens, "label/1/semibold");
  assert.equal(desktop.fontSize.px, 18);
  assert.equal(mobile.fontSize.px, 16);
  assert.equal(desktop.lineHeight.px, 24);
  assert.equal(desktop.fontWeight.n, 600);
  assert.equal(desktop.fontFamily.texte, "Source Sans Pro");
  assert.deepEqual(desktop.fontSize.nomsCss, ["--label-1-semibold-font-size", "--font-size-18"]);
});

test("contexte de typographie : mode fixé, sinon largeur", () => {
  assert.equal(contexteTypographie({ Typography: "prospect-desktop" }, 375), "prospect-desktop");
  assert.equal(contexteTypographie({}, 375), "prospect-mobile");
  assert.equal(contexteTypographie({}, 1280), "prospect-desktop");
});
