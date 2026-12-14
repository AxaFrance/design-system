import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";

const ICI = path.dirname(new URL(import.meta.url).pathname);
const NOTER = path.join(ICI, "../noter.mjs");

test("noter.mjs écrit notes.json et rapport.md, compte les fichiers illisibles et les divergences", () => {
  const d = mkdtempSync(path.join(os.tmpdir(), "cli-"));
  mkdirSync(path.join(d, "reponses"));
  const t = {
    composant: "Button", fiches: ["x.md"], modeles: ["m"], passages: 2,
    demandes: [
      { id: 1, type: "choix", demande: "A", attendu: { composant: ["Link"] }, source: "x.md:1" },
      { id: 2, type: "sans-reponse", demande: "B", attendu: { signale: true }, source: "x.md:2" },
      { id: 3, type: "code", demande: "C", attendu: { codeValide: true } },
      { id: 4, type: "choix", demande: "D", attendu: { aLaMain: "Le ton est sobre ?" } },
    ],
  };
  writeFileSync(path.join(d, "test.json"), JSON.stringify(t));
  const rep = (composant, extra = {}) => [
    { id: 1, composant, props: {}, affiche: true, libelle: null, elements: [], code: null, nonDocumente: null, explication: "ok" },
    { id: 2, composant: "Button", props: {}, affiche: true, libelle: null, elements: [], code: null, nonDocumente: null, explication: "Oui.", ...extra },
    { id: 3, composant: "Button", props: {}, affiche: true, libelle: null, elements: [], code: "<Button variant=\"nope\" />", nonDocumente: null, explication: "" },
    { id: 4, composant: "Button", props: {}, affiche: true, libelle: "Valider", elements: [], code: null, nonDocumente: null, explication: "" },
  ];
  writeFileSync(path.join(d, "reponses/m-avec-1.json"), "```json\n" + JSON.stringify(rep("Link")) + "\n```");
  writeFileSync(path.join(d, "reponses/m-avec-2.json"), JSON.stringify(rep("Button")));
  writeFileSync(path.join(d, "reponses/m-sans-1.json"), "n'importe quoi");
  const api = path.join(ICI, "fixtures/api-button.json");
  execFileSync("node", [NOTER, "--test", path.join(d, "test.json"), "--reponses", path.join(d, "reponses"), "--api", api]);
  const notes = JSON.parse(readFileSync(path.join(d, "notes.json"), "utf8"));
  const rapport = readFileSync(path.join(d, "rapport.md"), "utf8");
  assert.equal(notes.illisibles.length, 1);
  assert.equal(notes.divergences.length, 1);
  assert.equal(notes.divergences[0].id, 1);
  assert.equal(notes.manques.length, 2);
  assert.equal(notes.inventees.length + notes.invalides.length, 2);
  assert.equal(notes.aNoter.length, 2);
  assert.match(rapport, /## Fichiers illisibles/);
  assert.match(rapport, /Le ton est sobre \?/);
  assert.doesNotMatch(rapport, /[—–]/);
});

test("noter.mjs sans --test affiche l'aide et échoue ; --aide réussit", () => {
  const r = spawnSync("node", [NOTER], { encoding: "utf8" });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /Usage/);
  assert.match(execFileSync("node", [NOTER, "--aide"], { encoding: "utf8" }), /Usage/);
});

test("noter.mjs : une divergence ne se compte qu'avec la fiche, et sur les props notées seulement", () => {
  const d = mkdtempSync(path.join(os.tmpdir(), "cli-div-"));
  mkdirSync(path.join(d, "reponses"));
  const t = {
    composant: "Link", fiches: ["x.md"], modeles: ["m"], passages: 2,
    demandes: [{ id: 1, type: "choix", demande: "A", attendu: { composant: ["Link"], props: { variant: ["a"] } }, source: "x.md:1" }],
  };
  writeFileSync(path.join(d, "test.json"), JSON.stringify(t));
  const rep = (composant, props) => JSON.stringify([{ id: 1, composant, props, affiche: true, libelle: null, elements: [], code: null, nonDocumente: null, explication: "" }]);
  // Avec la fiche : seules des props non notées (href) changent, pas de divergence.
  writeFileSync(path.join(d, "reponses/m-avec-1.json"), rep("Link", { variant: "a", href: "/x" }));
  writeFileSync(path.join(d, "reponses/m-avec-2.json"), rep("Link", { variant: "a", href: "/y" }));
  // Sans la fiche : les passages divergent, mais cela ne se compte pas.
  writeFileSync(path.join(d, "reponses/m-sans-1.json"), rep("Link", { variant: "a" }));
  writeFileSync(path.join(d, "reponses/m-sans-2.json"), rep("Button", { variant: "b" }));
  execFileSync("node", [NOTER, "--test", path.join(d, "test.json"), "--reponses", path.join(d, "reponses")]);
  assert.equal(JSON.parse(readFileSync(path.join(d, "notes.json"), "utf8")).divergences.length, 0);
  // Avec la fiche, une prop notée qui change donne une divergence.
  writeFileSync(path.join(d, "reponses/m-avec-2.json"), rep("Link", { variant: "b" }));
  execFileSync("node", [NOTER, "--test", path.join(d, "test.json"), "--reponses", path.join(d, "reponses")]);
  const notes = JSON.parse(readFileSync(path.join(d, "notes.json"), "utf8"));
  assert.equal(notes.divergences.length, 1);
  assert.equal(notes.divergences[0].condition, "avec");
});

test("noter.mjs : l'aide cite lire-plugin-copilot.mjs pour --api", () => {
  assert.match(execFileSync("node", [NOTER, "--aide"], { encoding: "utf8" }), /lire-plugin-copilot\.mjs/);
});
