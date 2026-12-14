import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { analyserJsx, chargerApi, verifierCode } from "../lib/jsx.mjs";

const ICI = path.dirname(new URL(import.meta.url).pathname);
const api = () => chargerApi([path.join(ICI, "fixtures/api-button.json")]);

test("analyserJsx lit les attributs texte, expression, booléen et ignore les balises en minuscule", () => {
  const b = analyserJsx(`<div className="x"><Button variant="primary" disabled onClick={() => { go("a>b"); }} iconLeft={<Icon name="x" />} size={'s'}>Enregistrer</Button></div>`);
  const bouton = b.find((x) => x.composant === "Button");
  assert.deepEqual(bouton.attributs.map((a) => [a.nom, a.litteral]), [
    ["variant", "primary"], ["disabled", "true"], ["onClick", undefined], ["iconLeft", undefined], ["size", "s"],
  ]);
  assert.ok(b.some((x) => x.composant === "Icon"));
  assert.ok(!b.some((x) => x.composant === "div"));
});

test("analyserJsx gère le spread, les apostrophes dans le texte et les composants à point", () => {
  const b = analyserJsx(`<Modal.Footer {...props}><Button variant={"ghost"}>Annuler l'envoi</Button></Modal.Footer>`);
  assert.deepEqual(b.map((x) => x.composant), ["Modal.Footer", "Button"]);
  assert.equal(b[1].attributs[0].litteral, "ghost");
});

test("chargerApi lit un titre, accepte une liste et plusieurs fichiers", () => {
  const a = api();
  assert.ok(a.get("Button").props.get("variant").has("secondary-inverse"));
  assert.equal(a.get("Button").props.get("onClick"), null);
});

test("chargerApi refuse un format inattendu avec le format attendu dans le message", () => {
  assert.throws(() => chargerApi([path.join(ICI, "fixtures/button-2026-12-04/haiku-avec-1.json")]), /Fichier --api invalide|illisible/);
});

test("verifierCode accepte un code conforme", () => {
  const r = verifierCode(`<Button variant="secondary-inverse" onClick={go} aria-label="x" data-testid="b">Contacter</Button>`, api(), ["Button"]);
  assert.equal(r.statut, "ok");
});

test("verifierCode signale une prop inventée, une valeur hors options et un composant déclaré inconnu", () => {
  const a = api();
  const r = verifierCode(`<Button hierarchy="primary" variant="danger" />`, a, ["Button"]);
  assert.equal(r.statut, "ko");
  assert.deepEqual(r.inventees.map((x) => x.prop), ["hierarchy"]);
  assert.deepEqual(r.invalides.map((x) => [x.prop, x.valeur]), [["variant", "danger"]]);
  const inconnu = verifierCode(`<ClickIcon />`, a, ["ClickIcon"]);
  assert.equal(inconnu.statut, "ko");
  assert.match(inconnu.problemes[0], /composant inconnu/);
});

test("un enrobage absent de l'API est signalé sans échec", () => {
  const r = verifierCode(`<Modal><Button variant="primary">Oui</Button></Modal>`, api(), ["Button"]);
  assert.equal(r.statut, "ok");
  assert.deepEqual(r.inconnus, ["Modal"]);
});

test("sans API, le code est non vérifié ; sans code, il échoue", () => {
  assert.equal(verifierCode("<Button />", null).statut, "non-verifie");
  assert.equal(verifierCode(null, api()).statut, "ko");
  assert.equal(verifierCode("const a = 1;", api()).statut, "ko");
});
