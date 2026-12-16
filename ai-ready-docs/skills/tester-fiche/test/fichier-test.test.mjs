import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { lireTest, validerTest } from "../lib/fichier-test.mjs";

const ICI = path.dirname(new URL(import.meta.url).pathname);
const valide = () => JSON.parse(JSON.stringify({
  composant: "Button", fiches: ["b2c/composants/button/button.md"], voisines: [], modeles: ["claude-haiku-5-5"], passages: 1,
  demandes: [{ id: 1, type: "choix", demande: "x", attendu: { composant: ["Link"] } }],
}));

test("le fichier de test du 2026-12-04 est valide", () => {
  assert.equal(lireTest(path.join(ICI, "fixtures/grille-button-2026-12-04.json")).composant, "Button");
});

test("un fichier valide ne donne aucune erreur", () => assert.deepEqual(validerTest(valide()), []));

test("les erreurs disent où est le problème", () => {
  const t = valide();
  t.passages = 0;
  t.demandes[0].type = "autre";
  t.demandes[0].attendu = { composant: "Link", inconnue: 1, libelle: { regex: "(" } };
  const e = validerTest(t).join("\n");
  assert.match(e, /passages/);
  assert.match(e, /demandes\[0\]\.type/);
  assert.match(e, /attendu\.inconnue : clé inconnue/);
  assert.match(e, /attendu\.libelle\.regex : expression régulière invalide/);
});

test("deux demandes ne partagent pas un numéro, et attendu n'est pas vide", () => {
  const t = valide();
  t.demandes.push({ id: 1, type: "piege", demande: "y", attendu: {} });
  const e = validerTest(t).join("\n");
  assert.match(e, /numéro 1 est déjà pris/);
  assert.match(e, /au moins une règle/);
});

test("lireTest rend un message clair pour un fichier absent ou qui n'est pas du JSON", () => {
  assert.throws(() => lireTest("/inexistant.json"), /Fichier de test illisible/);
  const d = mkdtempSync(path.join(os.tmpdir(), "tf-"));
  writeFileSync(path.join(d, "t.json"), "{pas du json");
  assert.throws(() => lireTest(path.join(d, "t.json")), /n'est pas du JSON valide/);
  writeFileSync(path.join(d, "u.json"), JSON.stringify({ composant: "X" }));
  assert.throws(() => lireTest(path.join(d, "u.json")), /Fichier de test invalide[\s\S]*fiches/);
});

test("codeInterdit : une liste de noms de props est attendue", () => {
  const t = valide();
  t.demandes[0].attendu = { composant: ["Toggle"], codeInterdit: ["label", "style"] };
  assert.deepEqual(validerTest(t), []);
  t.demandes[0].attendu = { codeInterdit: "label" };
  assert.match(validerTest(t).join("\n"), /attendu\.codeInterdit : une liste de noms de props est attendue/);
  t.demandes[0].attendu = { codeInterdit: [] };
  assert.match(validerTest(t).join("\n"), /attendu\.codeInterdit/);
});
