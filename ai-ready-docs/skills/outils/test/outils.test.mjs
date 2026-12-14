import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { PNG } from "pngjs";
import { construireAide } from "../lib/cli.mjs";
import { validerControles } from "../lib/comportement.mjs";
import { analyserDependances, lireJsonDeFiches, rendreMarkdown } from "../lib/dependances.mjs";
import { FigmaApi, lireNomVariante } from "../lib/figma.mjs";
import { comparerImages, surFondBlanc } from "../lib/pixels.mjs";
import { construireRapport, grouperEcarts, libelleVariantes } from "../lib/rapport.mjs";
import { decrireArgTypes, pageDocsDuTitre, resoudreTitre, storiesDuTitre } from "../lib/storybook.mjs";
import { fixture } from "./aide.mjs";

const png = (l, h, rgba) => {
  const p = new PNG({ width: l, height: h });
  for (let i = 0; i < l * h; i++) p.data.set(rgba, i * 4);
  return PNG.sync.write(p);
};

test("aide : chaque option est décrite", () => {
  const a = construireAide({ nom: "x.mjs", resume: "fait x", options: { fiche: { type: "string", requis: true, description: "Dossier." } }, exemple: "node x.mjs" });
  assert.match(a, /--fiche <valeur>\s+Dossier\. \(obligatoire\)/);
  assert.match(a, /--aide/);
});

test("pixels : images de tailles différentes sur fond blanc", () => {
  assert.equal(comparerImages(png(10, 10, [255, 0, 0, 255]), png(10, 10, [255, 0, 0, 255])).nb, 0);
  const r = comparerImages(png(10, 10, [255, 0, 0, 255]), png(10, 20, [255, 0, 0, 255]));
  assert.deepEqual(r.tailleFigma, [10, 10]);
  assert.deepEqual(r.tailleStorybook, [10, 20]);
  assert.equal(r.nb, 100);
  assert.equal(r.pourcentage, 50);
  const fond = surFondBlanc(PNG.sync.read(png(1, 1, [0, 0, 0, 0])), 2, 2);
  assert.deepEqual([...fond.data.slice(0, 4)], [255, 255, 255, 255]);
});

test("dépendances : utilise et utilisé par, avec le chemin de la fiche", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dep-"));
  const ecrire = (nom, uses, md = true) => {
    fs.mkdirSync(path.join(dir, nom.toLowerCase()), { recursive: true });
    fs.writeFileSync(path.join(dir, nom.toLowerCase(), `${nom.toLowerCase()}.json`), JSON.stringify({ meta: { name: nom }, structure: { uses } }));
    if (md) fs.writeFileSync(path.join(dir, nom.toLowerCase(), `${nom.toLowerCase()}.md`), "#");
  };
  ecrire("Button", ["Spinner", "icon/x"]);
  ecrire("Spinner", []);
  ecrire("Dialog", ["Button"]);
  ecrire("_Cell", ["Button"], false);
  fs.writeFileSync(path.join(dir, "autre.json"), "{}");
  const fiches = lireJsonDeFiches(dir);
  assert.equal(fiches.length, 4);
  const r = analyserDependances(fiches, "button", dir);
  assert.deepEqual(r.utilise.map((d) => d.nom), ["Spinner", "icon/x"]);
  assert.equal(r.utilise[0].fiche, path.join("spinner", "spinner.md"));
  assert.equal(r.utilise[1].fiche, null);
  assert.deepEqual(r.utilisePar.map((d) => d.nom), ["_Cell", "Dialog"]);
  assert.match(rendreMarkdown(r), /_Cell : pas de fiche Markdown, JSON seul/);
  assert.equal(analyserDependances(fiches, "Inconnu", dir), null);
  // Avec le dossier parent comme base, les chemins gardent le dossier des fiches : « b2c/composants/... » depuis ai-ready-docs.
  const depuisLeParent = analyserDependances(fiches, "button", path.dirname(dir));
  assert.equal(depuisLeParent.utilise[0].fiche, path.join(path.basename(dir), "spinner", "spinner.md"));
});

test("figma : lecture du nom d'une variante", () => {
  assert.deepEqual(lireNomVariante("state=default, disabled=false"), { state: "default", disabled: "false" });
});

test("figma : l'API attend Retry-After après un 429", async () => {
  const reponses = [new Response("", { status: 429, headers: { "retry-after": "0" } }), new Response(JSON.stringify({ meta: { file_key: "F", node_id: "1:2" } }), { status: 200 })];
  const origine = globalThis.fetch;
  const appels = [];
  globalThis.fetch = async (url, opts) => { appels.push([url, opts.headers["X-Figma-Token"]]); return reponses.shift(); };
  const avert = console.warn;
  console.warn = () => {};
  try {
    const r = await new FigmaApi("jeton").trouverEnsemble("cle");
    assert.deepEqual(r, { fileKey: "F", nodeId: "1:2" });
    assert.equal(appels.length, 2);
    assert.match(appels[0][0], /component_sets\/cle$/);
  } finally {
    globalThis.fetch = origine;
    console.warn = avert;
  }
});

test("figma : repli sur components quand l'ensemble est introuvable", async () => {
  const origine = globalThis.fetch;
  const urls = [];
  globalThis.fetch = async (url) => {
    urls.push(url);
    return url.includes("component_sets") ? new Response("", { status: 404 }) : new Response(JSON.stringify({ meta: { file_key: "F", node_id: "3:4" } }), { status: 200 });
  };
  try {
    assert.equal((await new FigmaApi("j").trouverEnsemble("c")).nodeId, "3:4");
    assert.equal(urls.length, 2);
  } finally {
    globalThis.fetch = origine;
  }
});

test("comportement : validation des contrôles", () => {
  assert.deepEqual(validerControles(JSON.parse(fs.readFileSync(fixture("controles.json"), "utf8"))), []);
  const e = validerControles([{ nom: "x", story: "s", etapes: [{ touche: "Tab", clic: "a" }], attendu: { bidule: 1 } }]);
  assert.ok(e.some((m) => m.includes("une seule action")));
  assert.ok(e.some((m) => m.includes("attendu.bidule est inconnu")));
});

test("storybook : titres et description des arguments", () => {
  const entrees = [{ type: "story", title: "Components/Button", id: "a" }, { type: "docs", title: "Components/Button", id: "b" }, { type: "story", title: "Components/Divider", id: "c" }];
  assert.deepEqual(storiesDuTitre(entrees, "components/button").map((e) => e.id), ["a"]);
  const d = decrireArgTypes({ variant: { control: { type: "select" }, options: ["a", "b"] }, children: { type: { name: "string" }, control: "text" } }, { children: "Label" });
  assert.deepEqual(d.variant.options, ["a", "b"]);
  assert.equal(d.children.defaut, "Label");
  assert.equal(d.children.type, "string");
});

test("storybook : un titre qui ne diffère que par ses caractères de fin est accepté, la page Docs est donnée", () => {
  const entrees = [
    { type: "story", title: "Components/Link 🚧", id: "components-link-🚧--link" },
    { type: "docs", title: "Components/Link 🚧", id: "components-link-🚧--docs" },
    { type: "story", title: "Components/Button", id: "components-button--playground" },
    { type: "story", title: "Components/Button 🚧", id: "autre" },
  ];
  assert.deepEqual(resoudreTitre(entrees, "Components/Link"), { titre: "Components/Link 🚧", approche: true });
  assert.deepEqual(resoudreTitre(entrees, "components/link"), { titre: "Components/Link 🚧", approche: true });
  assert.deepEqual(resoudreTitre(entrees, "Components/Link 🚧"), { titre: "Components/Link 🚧", approche: false });
  // Le titre exact l'emporte sur le titre approché.
  assert.deepEqual(resoudreTitre(entrees, "Components/Button"), { titre: "Components/Button", approche: false });
  assert.equal(resoudreTitre(entrees, "Components/Lin"), null);
  assert.equal(pageDocsDuTitre(entrees, "Components/Link 🚧"), "components-link-🚧--docs");
  assert.equal(pageDocsDuTitre(entrees, "Components/Button"), null);
  const reel = resoudreTitre(entrees, "Components/Link").titre;
  assert.deepEqual(storiesDuTitre(entrees, reel).map((e) => e.id), ["components-link-🚧--link"]);
});

test("rapport : regroupe les écarts identiques et décrit ce qui distingue les variantes", () => {
  const l = (variante, statut = "valeur") => ({ variante, calque: "root", propriete: "radius", sous: "border-top-left-radius", token: "t", valeurAttendue: "1", variableCode: "", valeurCalculee: "2", statut });
  const lignes = [l("size=a,state=x"), { ...l("size=a,state=x"), sous: "border-top-right-radius" }, l("size=b,state=x")];
  const g = grouperEcarts(lignes);
  assert.equal(g.length, 1);
  assert.deepEqual(g[0].variantes, ["size=a,state=x", "size=b,state=x"]);
  libelleVariantes(["size=a,state=x"]);
  const v = (slug) => ({ slug, values: {}, lignes: [] });
  const r = { meta: { composant: "C", versionFiche: "1", codeVersion: "2", storybook: "u", tokens: "t", captures: 0 }, noms: { lignes: [], sansFigma: [] }, couverture: [], contextes: [], variantesControlees: 2, variantes: [{ ...v("size=a"), lignes }, v("size=b"), v("size=c")] };
  const md = construireRapport(r);
  for (const titre of ["## Noms", "## Couverture", "## Valeurs et tokens", "## Captures", "### Écarts de valeur"]) assert.ok(md.includes(titre), titre);
  assert.ok(md.includes("2 variantes : size=a\\|b |"));
});
