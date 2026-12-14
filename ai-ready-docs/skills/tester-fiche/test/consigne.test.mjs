import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { construireConsigne, lireGabarit } from "../lib/consigne.mjs";

const ICI = path.dirname(new URL(import.meta.url).pathname);
const gabarit = lireGabarit(path.join(ICI, "../consigne.md"));

test("le gabarit a deux parties, sans marqueur oublié", () => {
  assert.match(gabarit.avec, /\{\{FICHES\}\}/);
  assert.doesNotMatch(gabarit.sans, /\{\{FICHES\}\}/);
  for (const c of ["avec", "sans"]) assert.match(gabarit[c], /\{\{N\}\}[\s\S]*\{\{DEMANDES\}\}/);
  assert.match(gabarit.avec, /nonDocumente au lieu de deviner/);
  assert.doesNotMatch(gabarit.sans, /au lieu de deviner/);
});

test("la consigne place la fiche testée avant les voisines, et ne la met pas dans la condition sans", () => {
  const racine = mkdtempSync(path.join(os.tmpdir(), "cs-"));
  mkdirSync(path.join(racine, "b2c/button"), { recursive: true });
  writeFileSync(path.join(racine, "b2c/button/button.md"), "# Button $& $1\n");
  writeFileSync(path.join(racine, "b2c/button/link.md"), "# Link\n");
  const t = { fiches: ["b2c/button/button.md"], voisines: ["b2c/button/link.md"] };
  const demandes = [{ id: 3, demande: "Fais A." }, { id: 5, demande: "Fais B." }];
  const avec = construireConsigne(gabarit, "avec", { test: t, demandes, racine });
  assert.ok(avec.indexOf('<fiche nom="button.md">') < avec.indexOf('<fiche nom="link.md">'));
  assert.match(avec, /# Button \$& \$1/);
  assert.match(avec, /3\. « Fais A\. »\n5\. « Fais B\. »/);
  assert.match(avec, /tableau JSON de 2 objets/);
  const sans = construireConsigne(gabarit, "sans", { test: t, demandes, racine });
  assert.doesNotMatch(sans, /<fiche/);
  assert.doesNotMatch(sans, /\{\{/);
});

test("une fiche absente donne un message qui cite le chemin cherché", () => {
  assert.throws(() => construireConsigne(gabarit, "avec", { test: { fiches: ["nope.md"] }, demandes: [], racine: "/tmp" }), /Fiche illisible : \/tmp\/nope\.md/);
});
