// Rejoue le test du 2026-12-04 : le nouveau notateur doit retrouver les scores de noter.py et du README du test.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { lireTest } from "../lib/fichier-test.mjs";
import { noterDossier } from "../noter.mjs";
import { convertirTexte } from "./convertir-ancien-format.mjs";

const ICI = path.dirname(new URL(import.meta.url).pathname);
const anciennes = path.join(ICI, "fixtures/button-2026-12-04");

function dossierConverti() {
  const d = mkdtempSync(path.join(os.tmpdir(), "val-"));
  mkdirSync(path.join(d, "reponses"));
  for (const f of readdirSync(anciennes)) writeFileSync(path.join(d, "reponses", f), convertirTexte(readFileSync(path.join(anciennes, f), "utf8")));
  return path.join(d, "reponses");
}

const ATTENDU = {
  "sonnet|avec": [3, 3, 3, 3, 3, 3, 3],
  "sonnet|sans": [3, 0, 3, 3, 0, 0, 0],
  "haiku|avec": [3, 3, 3, 3, 3, 3, 3],
  "haiku|sans": [1, 0, 1, 3, 0, 0, 1],
};

test("scores du README du 2026-12-04, demande par demande", () => {
  const { notes } = noterDossier({ test: lireTest(path.join(ICI, "fixtures/grille-button-2026-12-04.json")), dossierReponses: dossierConverti() });
  assert.equal(notes.illisibles.length, 0);
  for (const s of notes.scores) {
    const attendu = ATTENDU[`${s.modele}|${s.condition}`];
    assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map((i) => s.parDemande[i].ok), attendu, `${s.modele} ${s.condition}`);
    assert.ok([1, 2, 3, 4, 5, 6, 7].every((i) => s.parDemande[i].n === 3));
  }
  const total = (c) => notes.totaux.find((t) => t.condition === c).total.ok;
  assert.equal(total("avec"), 42);
  assert.equal(total("sans"), 15);
});

test("même résultat que noter.py, passage par passage", { skip: !hasPython() }, () => {
  const script = path.join(ICI, "fixtures/noter.py");
  const sortie = execFileSync("python3", ["-I", script, anciennes], { encoding: "utf8" });
  const echecsPython = new Set([...sortie.matchAll(/(sonnet|haiku)-(\d):Q(\d)/g)].map((m) => `${m[1]}|sans|${m[2]}|${m[3]}`));
  const { notes } = noterDossier({ test: lireTest(path.join(ICI, "fixtures/grille-button-2026-12-04.json")), dossierReponses: dossierConverti() });
  const echecsJs = new Set(notes.ratees.map((r) => `${r.modele}|${r.condition}|${r.passage}|${r.id}`));
  assert.deepEqual([...echecsJs].sort(), [...echecsPython].sort());
});

function hasPython() {
  try { execFileSync("python3", ["--version"]); return true; } catch { return false; }
}
