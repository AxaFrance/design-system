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

const reponse = (id, extra = {}) => ({ id, composant: "Link", props: {}, affiche: true, libelle: null, elements: [], code: null, nonDocumente: null, explication: "", ...extra });
function preparer(prefixe, demandes, fichiers) {
  const d = mkdtempSync(path.join(os.tmpdir(), prefixe));
  mkdirSync(path.join(d, "reponses"));
  writeFileSync(path.join(d, "test.json"), JSON.stringify({ composant: "Link", fiches: ["x.md"], modeles: ["m"], passages: 2, demandes }));
  for (const [nom, contenu] of Object.entries(fichiers)) writeFileSync(path.join(d, "reponses", nom), JSON.stringify(contenu));
  return d;
}
const lancerNoter = (d, ...extra) => {
  execFileSync("node", [NOTER, "--test", path.join(d, "test.json"), "--reponses", path.join(d, "reponses"), ...extra]);
  return { notes: JSON.parse(readFileSync(path.join(d, "notes.json"), "utf8")), rapport: readFileSync(path.join(d, "rapport.md"), "utf8") };
};

test("noter.mjs : des passages qui répondent différemment mais tous justes ne font pas une divergence", () => {
  const d = preparer("cli-ju-", [{ id: 1, type: "frontiere", demande: "A", attendu: { composant: ["CheckboxText", "Checkbox"] }, source: "x.md:1" }], {
    "m-avec-1.json": [reponse(1, { composant: "CheckboxText" })],
    "m-avec-2.json": [reponse(1, { composant: "Checkbox" })],
  });
  assert.equal(lancerNoter(d).notes.divergences.length, 0);
  // Avec une réponse fausse dans le groupe, la divergence revient.
  writeFileSync(path.join(d, "reponses/m-avec-2.json"), JSON.stringify([reponse(1, { composant: "Radio" })]));
  assert.equal(lancerNoter(d).notes.divergences.length, 1);
});

test("noter.mjs : une réponse encore à noter à la main ne compte pas comme juste pour les divergences", () => {
  const d = preparer("cli-am-", [{ id: 1, type: "piege", demande: "A", attendu: { composant: ["Link", "Button"], aLaMain: "Aide visible ?" }, source: "x.md:1" }], {
    "m-avec-1.json": [reponse(1)],
    "m-avec-2.json": [reponse(1, { composant: "Button" })],
  });
  assert.equal(lancerNoter(d).notes.divergences.length, 1);
});

test("noter.mjs : les demandes sans-reponse sortent du score sans la fiche, et le rapport les donne à part", () => {
  const demandes = [
    { id: 1, type: "choix", demande: "A", attendu: { composant: ["Link"] }, source: "x.md:1" },
    { id: 2, type: "sans-reponse", demande: "B", attendu: { signale: true }, source: "x.md:2" },
  ];
  const ok = [reponse(1), reponse(2, { nonDocumente: "à ma connaissance, rien" })];
  const d = preparer("cli-sr-", demandes, { "m-avec-1.json": ok, "m-sans-1.json": ok });
  const { notes, rapport } = lancerNoter(d);
  const sans = notes.scores.find((s) => s.condition === "sans");
  const avec = notes.scores.find((s) => s.condition === "avec");
  assert.deepEqual([sans.total.ok, sans.total.n], [1, 1]);
  assert.deepEqual([avec.total.ok, avec.total.n], [2, 2]);
  assert.deepEqual(notes.totaux.find((t) => t.condition === "sans").total, { ok: 1, n: 1, attente: 0 });
  assert.deepEqual(notes.sansReponseSansFiche, [{ id: 2, ok: 1, n: 1, attente: 0 }]);
  assert.match(rapport, /ne compte pas les demandes sans réponse/);
});

test("noter.mjs --notes : intègre les notes à la main, signale les réponses sans note et les notes sans réponse", () => {
  const demandes = [{ id: 1, type: "piege", demande: "A", attendu: { aLaMain: "Aide visible ?" }, source: "x.md:1" }];
  const d = preparer("cli-nt-", demandes, {
    "m-avec-1.json": [reponse(1)], "m-avec-2.json": [reponse(1)], "m-avec-3.json": [reponse(1)],
  });
  const sans = lancerNoter(d);
  assert.equal(sans.notes.aNoter.length, 3);
  writeFileSync(path.join(d, "notes-a-la-main.json"), JSON.stringify({ notes: [
    { id: 1, modele: "m", condition: "avec", passage: 1, juste: true, motif: "aide ajoutée" },
    { id: 1, modele: "m", condition: "avec", passage: 2, juste: false, motif: "Switch grisé sans texte" },
    { id: 9, modele: "m", condition: "avec", passage: 1, juste: true, motif: "inconnue" },
  ] }));
  const { notes, rapport } = lancerNoter(d, "--notes", path.join(d, "notes-a-la-main.json"));
  assert.deepEqual([notes.scores[0].total.ok, notes.scores[0].total.n, notes.scores[0].total.attente], [1, 2, 1]);
  assert.equal(notes.aNoter.length, 1);
  assert.equal(notes.aNoter[0].passage, 3);
  assert.equal(notes.notesInconnues.length, 1);
  assert.equal(notes.ratees.length, 1);
  assert.match(rapport, /## Notes à la main/);
  assert.match(rapport, /Switch grisé sans texte/);
  assert.match(rapport, /1 réponse\(s\) restent sans note/);
  assert.match(rapport, /## Notes sans réponse à noter/);
  assert.doesNotMatch(rapport, /[—–]/);
});

test("noter.mjs --notes : un fichier de notes mal formé échoue avec un message", () => {
  const d = preparer("cli-nm-", [{ id: 1, type: "choix", demande: "A", attendu: { composant: ["Link"] } }], { "m-avec-1.json": [reponse(1)] });
  writeFileSync(path.join(d, "n.json"), JSON.stringify([{ id: 1, modele: "m", condition: "avec", passage: 1, juste: "oui" }]));
  const r = spawnSync("node", [NOTER, "--test", path.join(d, "test.json"), "--reponses", path.join(d, "reponses"), "--notes", path.join(d, "n.json")], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /juste/);
});
