import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";
import { comparerAuToken, jouerControle, validerControles } from "../lib/comportement.mjs";
import { couvertureVariante, validerCorrespondance } from "../lib/correspondance.mjs";
import { lireEcartsConnus } from "../lib/ecarts.mjs";
import { rangerImagesBridge } from "../lib/figma.mjs";
import { margeCapture, remplacerLibelle } from "../lib/mesure.mjs";
import { lancerNavigateur } from "../lib/navigateur.mjs";
import { comparerImages, surFondBlanc, trierEcarts } from "../lib/pixels.mjs";
import { construireRapport, libelleVariantes } from "../lib/rapport.mjs";
import { construireTokens, resoudreToken } from "../lib/tokens.mjs";
import { ajouterTailleRendue } from "../lib/valeurs.mjs";
import { json } from "./aide.mjs";

const ici = path.dirname(fileURLToPath(import.meta.url));
const fiche = json("button-reduit.json");
const corr = json("button-correspondance.json");
const base = { state: "default", disabled: "false", loading: "false", hierarchy: "primary", colorScheme: "default", size: "large", iconOnly: "false", breakpoint: "0" };

// Page de test : un navigateur réel, ou rien si Chrome manque.
let navigateur;
try {
  navigateur = await lancerNavigateur();
} catch {
  navigateur = null;
}
const avecPage = async (html, f) => {
  const page = await navigateur.newPage();
  try {
    await page.setContent(html);
    await f(page);
  } finally {
    await page.close();
  }
};
test.after(() => navigateur?.close());

test("écarts connus : un fichier absent veut dire aucun écart", () => {
  const r = lireEcartsConnus(path.join(os.tmpdir(), "absent-ecarts-connus.json"));
  assert.deepEqual(r.ecarts, []);
  assert.match(r.message, /Aucun écart connu pour ce composant \(fichier absent\)/);
  assert.deepEqual(lireEcartsConnus(undefined), { ecarts: [], message: "" });
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "ec-")), "e.json");
  fs.writeFileSync(f, '[{"calque":"root"}]');
  assert.equal(lireEcartsConnus(f).ecarts.length, 1);
  fs.writeFileSync(f, "{");
  assert.throws(() => lireEcartsConnus(f), /pas du JSON valide/);
});

test("couverture : une clé absente de api.props prend la valeur par défaut de styles.default.when", () => {
  const sans = { ...corr, sansEquivalent: { ...corr.sansEquivalent } };
  delete sans.sansEquivalent.breakpoint;
  sans.regles = sans.regles.filter((r) => !("breakpoint" in r.quand));
  assert.equal(couvertureVariante(fiche, sans, base).statut, "couverte");
  const autre = couvertureVariante(fiche, sans, { ...base, breakpoint: "1024" });
  assert.equal(autre.statut, "non-couverte");
  assert.match(autre.raison, /breakpoint=1024/);
  // Une règle ou sansEquivalent la couvre.
  assert.equal(couvertureVariante(fiche, corr, { ...base, breakpoint: "1024" }).statut, "couverte");
});

test("correspondance : la clé libelle est validée", () => {
  assert.deepEqual(validerCorrespondance({ ...corr, libelle: { selecteur: "button", texte: "Label" } }), []);
  assert.ok(validerCorrespondance({ ...corr, libelle: { selecteur: "button" } }).some((m) => m.includes("`libelle`")));
  assert.ok(validerCorrespondance({ ...corr, libelle: "Label" }).some((m) => m.includes("`libelle`")));
});

test("libellé : remplace les nœuds texte, pas les éléments enfants", { skip: !navigateur }, async () => {
  await avecPage("<div id=r><button>Label <!-- --> primary<svg id=ico></svg><span>garde</span></button></div>", async (page) => {
    const n = await remplacerLibelle(page, "#r button", "Label");
    assert.equal(n, 2);
    assert.equal(await page.evaluate(() => document.querySelector("#r button").textContent.trim()), "Labelgarde");
    assert.equal(await page.evaluate(() => !!document.querySelector("#ico")), true);
    assert.equal(await remplacerLibelle(page, "#r absent", "x"), 0);
  });
});

test("capture : la marge couvre l'anneau de focus et l'ombre", () => {
  assert.equal(margeCapture({ "outline-style": "none", "outline-width": "3px", "outline-offset": "2px", "box-shadow": "none" }), 0);
  assert.equal(margeCapture({ "outline-style": "solid", "outline-width": "2px", "outline-offset": "2px", "box-shadow": "none" }), 4);
  assert.equal(margeCapture({ "outline-style": "solid", "outline-width": "2px", "outline-offset": "-4px", "box-shadow": "none" }), 0);
  assert.equal(margeCapture({ "outline-style": "none", "outline-width": "0px", "outline-offset": "0px", "box-shadow": "rgb(0, 0, 0) 2px 3px 4px 1px" }), 8);
  assert.equal(margeCapture({ "outline-style": "none", "outline-width": "0px", "outline-offset": "0px", "box-shadow": "rgb(0, 0, 0) 0px 0px 0px 2px, rgba(0, 0, 0, 0.5) 0px 0px 10px 0px inset" }), 2);
  assert.equal(margeCapture({ "outline-style": "solid", "outline-width": "2px", "outline-offset": "1px", "box-shadow": "rgb(0, 0, 0) 0px 0px 8px 0px" }), 8);
});

const rouge = [255, 0, 0, 255];
const png = (l, h, rgba) => {
  const p = new PNG({ width: l, height: h });
  for (let i = 0; i < l * h; i++) p.data.set(rgba, i * 4);
  return PNG.sync.write(p);
};

test("pixels : les images sont alignées au centre", () => {
  const f = PNG.sync.read(png(2, 2, [0, 0, 0, 255]));
  const g = surFondBlanc(f, 6, 4);
  const noir = (x, y) => g.data[(y * 6 + x) * 4] === 0;
  assert.ok(noir(2, 1) && noir(3, 2));
  assert.ok(!noir(0, 0) && !noir(5, 3) && !noir(1, 1));
  // Un cadre plus grand qui entoure la même forme ne fait plus de différence.
  const cadre = new PNG({ width: 6, height: 6 });
  cadre.data.fill(255);
  for (let y = 2; y < 4; y++) for (let x = 2; x < 4; x++) cadre.data.set([0, 0, 0, 255], (y * 6 + x) * 4);
  assert.equal(comparerImages(PNG.sync.write(cadre), png(2, 2, [0, 0, 0, 255])).nb, 0);
});

test("pixels : écarts de taille en pixels CSS, triés avant le pourcentage", () => {
  const r = comparerImages(png(10, 10, rouge), png(14, 8, rouge));
  assert.equal(r.ecartLargeur, 2);
  assert.equal(r.ecartHauteur, -1);
  const l = (slug, ecartLargeur, ecartHauteur, pourcentage) => ({ slug, ecartLargeur, ecartHauteur, pourcentage });
  const tri = trierEcarts([l("a", 0, 0, 50), l("b", 0, 1, 2), l("c", 0, 0, 10), l("d", -3, 0, 5)]);
  assert.deepEqual(tri.map((x) => x.slug), ["d", "b", "a", "c"]);
});

test("lister-variantes.js : FILTRE ne garde que les variantes qui contiennent toutes les valeurs", async () => {
  const code = fs.readFileSync(path.join(ici, "..", "figma", "lister-variantes.js"), "utf8");
  const noms = ["state=default, hierarchy=primary, size=large", "state=hover, hierarchy=primary, size=small", "state=default, hierarchy=secondary, size=large"];
  const figma = {
    root: { name: "Lib", findAllWithCriteria: () => [{ type: "COMPONENT_SET", key: "K", id: "1:1", name: "Button", children: noms.map((name, i) => ({ type: "COMPONENT", id: `2:${i}`, name })) }] },
    loadAllPagesAsync: async () => {},
  };
  const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
  const lancer = (filtre) => new AsyncFunction("figma", code.replace('"FIGMA_KEY"', '"K"').replace("const FILTRE = {};", `const FILTRE = ${JSON.stringify(filtre)};`))(figma);
  assert.equal((await lancer({})).variantes.length, 3);
  const r = await lancer({ hierarchy: "primary", size: "large" });
  assert.deepEqual(Object.keys(r), ["fichier", "ensemble", "variantes"]);
  assert.deepEqual(r.variantes, [{ id: "2:0", name: noms[0] }]);
  assert.equal((await lancer({ hierarchy: "primar" })).variantes.length, 0);
});

test("capturer-figma --bridge : ne signale que les variantes du filtre sans image", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-"));
  const dossier = path.join(dir, "figma");
  fs.mkdirSync(dossier);
  fs.writeFileSync(path.join(dir, "2-0@2x.png"), "x");
  const variantes = [{ id: "2:0", name: "state=default, size=a" }, { id: "2:1", name: "state=hover, size=a" }, { id: "2:2", name: "state=default, size=b" }];
  const ordre = ["state", "size"];
  const voulues = new Map([["state=default,size=a", {}], ["state=hover,size=a", {}], ["state=press,size=a", {}]]);
  const r = rangerImagesBridge({ variantes, ordre, voulues, brut: dir, dossier });
  assert.equal(r.fait, 1);
  // size=b est exclu par le filtre : pas d'avertissement. hover a un id sans image, press est absente de Figma.
  assert.deepEqual(r.absentes, ["state=hover, size=a", "state=press,size=a"]);
  assert.ok(fs.existsSync(path.join(dossier, "state=default,size=a.png")));
});

test("rapport : les propriétés sans équivalent déclarées sont comptées à part", () => {
  const noms = { lignes: [{ type: "propriete", statut: "ok" }, { type: "propriete", statut: "sans-equivalent" }, { type: "propriete", statut: "sans-equivalent" }, { type: "propriete", statut: "non-traite" }], sansFigma: [] };
  const r = { meta: { composant: "C", versionFiche: "1", codeVersion: "2", storybook: "u", tokens: "t", captures: 0 }, noms, couverture: [], contextes: [], variantesControlees: 0, variantes: [] };
  assert.match(construireRapport(r), /\| Noms \| 1 écart\(s\) sur 4 contrôles, 2 sans équivalent, déclarées,/);
});

test("rapport : « toutes celles » seulement si le groupe couvre tout l'ensemble de référence", () => {
  const slug = (h, c) => `hierarchy=${h},colorScheme=${c}`;
  const fiche36 = [];
  for (const h of ["primary", "tertiary"]) for (const c of ["default", "inverse"]) fiche36.push(slug(h, c));
  const couverture = fiche36.map((variante, i) => ({ variante, values: {}, statut: i === 3 ? "absente" : "couverte", raison: "pas de tertiary inverse" }));
  const v = (s) => ({ slug: s, values: {}, lignes: [] });
  const r = { meta: { composant: "C", versionFiche: "1", codeVersion: "2", storybook: "u", tokens: "t", captures: 0 }, noms: { lignes: [], sansFigma: [] }, couverture, contextes: [], variantesControlees: 1, variantes: [v(slug("primary", "default"))] };
  const md = construireRapport(r);
  assert.ok(!md.includes("toutes celles"), md);
  // Même ensemble complet : la mention reste vraie.
  const r2 = { ...r, variantes: fiche36.map(v), couverture: couverture.map((c) => ({ ...c, statut: "absente" })) };
  assert.match(construireRapport(r2), /4 variantes, toutes celles de la fiche/);
  libelleVariantes(["a=1"]);
});

test("min-height : la hauteur rendue s'ajoute à la valeur calculée, sans changer le statut", () => {
  const cmp = { statut: "valeur", valeurCalculee: "0 px" };
  assert.equal(ajouterTailleRendue(cmp, "min-height", { hauteur: 56, largeur: 120 }), "0 px (hauteur rendue 56 px)");
  assert.equal(ajouterTailleRendue(cmp, "min-width", { hauteur: 56, largeur: 120.456 }), "0 px (largeur rendue 120.46 px)");
  assert.equal(ajouterTailleRendue(cmp, "padding-top", { hauteur: 56 }), "0 px");
  assert.equal(ajouterTailleRendue({ statut: "ok", valeurCalculee: "56 px" }, "min-height", { hauteur: 56 }), "56 px");
  assert.equal(cmp.statut, "valeur");
});

test("comportement : validation des clés action, present, absent et token", () => {
  const c = (attendu) => [{ nom: "x", story: "s", attendu }];
  assert.deepEqual(validerControles(c({ action: { nom: "onClick", appelee: false }, present: "svg", absent: ".x", style: { selecteur: "button", propriete: "outline-color", valeur: "token:color/blue/400" } })), []);
  assert.ok(validerControles(c({ action: { nom: "onClick" } })).some((m) => m.includes("attendu.action")));
  assert.ok(validerControles(c({ present: 1 })).some((m) => m.includes("attendu.present")));
});

test("comportement : comparaison à un token, avec les tolérances de comparer.mjs", () => {
  const { tokens } = construireTokens(json("resolver-reduit.json"), "prospect-desktop");
  const t = resoudreToken(tokens, "color/blue/700");
  assert.equal(comparerAuToken(t, "rgb(0, 0, 143)").ok, true);
  assert.equal(comparerAuToken(t, "rgb(0, 0, 100)").ok, false);
  assert.equal(comparerAuToken({ kind: "px", px: 16 }, "16.3px").ok, true);
  assert.equal(comparerAuToken({ kind: "px", px: 16 }, "18px").ok, false);
});

// Une page qui imite le canal d'actions de Storybook.
const PAGE = `<div id=storybook-root>
<button id=a onclick="window.__STORYBOOK_PREVIEW__.channel.emit('storybook/actions/action-event', { data: { name: 'onClick' } })" style="outline: 2px solid rgb(0, 0, 143)">A</button>
<button id=b disabled style="pointer-events:none">B</button><span class=s></span></div>
<script>
  const ecouteurs = {};
  window.__STORYBOOK_PREVIEW__ = { channel: { on: (n, f) => (ecouteurs[n] ||= []).push(f), emit: (n, e) => (ecouteurs[n] || []).forEach((f) => f(e)) } };
</script>`;

test("comportement : Tab puis Enter appellent l'action, présent et absent, token", { skip: !navigateur }, async () => {
  await avecPage(PAGE, async (page) => {
    const { tokens } = construireTokens(json("resolver-reduit.json"), "prospect-desktop");
    const session = { page };
    const jouer = (c) => jouerControle(session, { nom: "t", story: "s", ...c }, "#storybook-root", { tokens });
    const r = await jouer({ etapes: [{ touche: "Tab" }, { touche: "Enter" }], attendu: { focus: "#a", action: { nom: "onClick", appelee: true }, present: ".s", absent: "svg", style: { selecteur: "#a", propriete: "outline-color", valeur: "token:color/blue/700" } } });
    assert.equal(r.ok, true, JSON.stringify(r.obtenu));
    const faux = await jouer({ etapes: [], attendu: { action: { nom: "onClick", appelee: true } } });
    assert.equal(faux.ok, false);
    const inconnu = await jouer({ etapes: [], attendu: { style: { selecteur: "#a", propriete: "outline-color", valeur: "token:color/inconnu/1" } } });
    assert.match(inconnu.obtenu[0].texte, /introuvable/);
  });
});

test("comportement : un clic sur un élément qui ne reçoit pas les événements se force après un délai court", { skip: !navigateur }, async () => {
  await avecPage(PAGE, async (page) => {
    const debut = Date.now();
    const r = await jouerControle({ page }, { etapes: [{ clic: "#b" }, { survol: "#b" }], attendu: { action: { nom: "onClick", appelee: false } } }, "#storybook-root");
    assert.equal(r.ok, true, JSON.stringify(r.obtenu));
    assert.ok(Date.now() - debut < 10000);
    assert.equal(r.notes.length, 2);
    assert.match(r.notes[0], /forcé après 2 s/);
  });
});
