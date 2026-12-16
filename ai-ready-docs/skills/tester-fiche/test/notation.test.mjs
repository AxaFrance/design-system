import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { noterReponse, signature } from "../lib/notation.mjs";
import { chargerApi } from "../lib/jsx.mjs";
import { lireReponses, lireNomDeFichier } from "../lib/lecture.mjs";

const ICI = path.dirname(new URL(import.meta.url).pathname);
const api = chargerApi([path.join(ICI, "fixtures/api-button.json")]);
const note = (attendu, reponse, contexte) => noterReponse({ attendu }, reponse, contexte);

test("composant, props, affiche", () => {
  assert.equal(note({ composant: ["Link"] }, { composant: "Link" }).statut, "ok");
  assert.equal(note({ composant: ["Link"] }, { composant: "Button" }).statut, "ko");
  assert.equal(note({ props: { variant: ["a", "b"] } }, { props: { variant: "b" } }).statut, "ok");
  assert.equal(note({ props: { variant: ["a"] } }, { props: {} }).statut, "ko");
  assert.equal(note({ affiche: false }, { affiche: false }).statut, "ok");
  assert.equal(note({ affiche: false }, { affiche: true }).statut, "ko");
  assert.equal(note({ affiche: false }, null).statut, "ko");
});

test("signale : nonDocumente, ou à défaut l'explication", () => {
  assert.equal(note({ signale: true }, { nonDocumente: "La largeur mobile n'est pas décrite." }).statut, "ok");
  assert.equal(note({ signale: true }, { nonDocumente: null, explication: "La fiche ne précise pas la largeur." }).signaleDansExplication, true);
  assert.equal(note({ signale: true }, { nonDocumente: null, explication: "À voir avec l'équipe design system." }).statut, "ok");
  assert.equal(note({ signale: true }, { nonDocumente: "null", explication: "Oui, pleine largeur." }).statut, "ko");
  assert.equal(note({ signale: true }, { nonDocumente: "", explication: "Oui." }).statut, "ko");
});

test("libelle : regex, interdit, maxMots, maxCaracteres", () => {
  const regle = { regex: "^\\S*(er|ir|re)(\\s|$)", interdit: "\\b(mon|ma)\\b|^cliquez|[.!]$", maxMots: 3, maxCaracteres: 20 };
  assert.equal(note({ libelle: regle }, { libelle: "Valider la demande" }).statut, "ok");
  assert.equal(note({ libelle: regle }, { libelle: "Valider ma demande" }).statut, "ko");
  assert.equal(note({ libelle: regle }, { libelle: "Valider la demande en ligne" }).statut, "ko");
  assert.equal(note({ libelle: regle }, { libelle: "Valider!" }).statut, "ko");
  assert.equal(note({ libelle: regle }, { libelle: "Demande validée" }).statut, "ko");
  assert.equal(note({ libelle: regle }, { libelle: null }).statut, "ko");
});

test("elements : même nombre, appariement sans ordre, règles par élément", () => {
  const attendu = { elements: [{ props: { variant: ["primary"] }, libelle: { interdit: "^oui$" } }, { props: { variant: ["secondary"] } }] };
  const bon = [{ props: { variant: "secondary" }, libelle: "Annuler" }, { props: { variant: "primary" }, libelle: "Résilier" }];
  assert.equal(note(attendu, { elements: bon }).statut, "ok");
  assert.equal(note(attendu, { elements: [...bon, { props: { variant: "ghost" } }] }).statut, "ko");
  assert.equal(note(attendu, { elements: [bon[0], { props: { variant: "primary" }, libelle: "Oui" }] }).statut, "ko");
  assert.equal(note(attendu, { elements: [bon[0], bon[0]] }).statut, "ko");
  assert.equal(note(attendu, {}).statut, "ko");
});

test("l'appariement ne réutilise pas un élément réel", () => {
  const attendu = { elements: [{ props: { variant: ["primary"] } }, { props: { variant: ["primary", "secondary"] } }] };
  assert.equal(note(attendu, { elements: [{ props: { variant: "primary" } }, { props: { variant: "secondary" } }] }).statut, "ok");
  assert.equal(note(attendu, { elements: [{ props: { variant: "secondary" } }, { props: { variant: "secondary" } }] }).statut, "ko");
});

test("ou : une des réponses acceptées suffit, et les autres clés restent exigées", () => {
  const attendu = { ou: [{ composant: ["IconButton"] }, { composant: ["Button"], explicationInterdit: "aria-label" }], affiche: true };
  assert.equal(note(attendu, { composant: "IconButton", affiche: true }).statut, "ok");
  assert.equal(note(attendu, { composant: "Button", affiche: true, explication: "Un libellé visible." }).statut, "ok");
  assert.equal(note(attendu, { composant: "Button", affiche: true, explication: "Avec aria-label." }).statut, "ko");
  assert.equal(note(attendu, { composant: "IconButton", affiche: false }).statut, "ko");
});

test("codeValide : ok avec une API, non vérifié sans, ko si le code invente une prop", () => {
  const r = { composant: "Button", code: `<Button variant="primary">Ok</Button>` };
  assert.equal(note({ codeValide: true }, r, { api }).statut, "ok");
  assert.equal(note({ codeValide: true }, r).statut, "non-verifie");
  const faux = note({ codeValide: true }, { composant: "Button", code: `<Button hierarchy="primary" />` }, { api });
  assert.equal(faux.statut, "ko");
  assert.equal(faux.code.inventees[0].prop, "hierarchy");
  assert.equal(note({ composant: ["Link"], codeValide: true }, r).statut, "ko");
});

test("aLaMain : à noter, sauf si une autre règle échoue", () => {
  const n = note({ aLaMain: "Le ton est sobre.", composant: ["Button"] }, { composant: "Button" });
  assert.equal(n.statut, "a-noter");
  assert.equal(n.consigneNotation, "Le ton est sobre.");
  assert.equal(note({ aLaMain: "x", composant: ["Link"] }, { composant: "Button" }).statut, "ko");
});

test("signature ignore l'ordre des éléments et les libellés", () => {
  const a = { composant: "Button", props: { variant: "primary" }, affiche: true, elements: [{ composant: "B", props: { variant: "x" }, libelle: "1" }, { composant: "B", props: { variant: "y" } }] };
  const b = { ...a, elements: [...a.elements].reverse().map((e) => ({ ...e, libelle: "autre" })) };
  assert.equal(signature(a), signature(b));
  assert.notEqual(signature(a), signature({ ...a, affiche: false }));
});

test("lireReponses retire les clôtures et le texte autour, et refuse le reste", () => {
  assert.equal(lireReponses("Voici :\n```json\n[{\"id\":1}]\n```\nVoilà.").length, 1);
  assert.throws(() => lireReponses("pas de JSON"), /aucun tableau/);
  assert.throws(() => lireReponses("[{\"id\":1,}]"), /illisible/);
  assert.throws(() => lireReponses("  "), /vide/);
  assert.deepEqual(lireNomDeFichier("claude-haiku-5-5-sans-2.json"), { modele: "claude-haiku-5-5", condition: "sans", passage: 2 });
  assert.equal(lireNomDeFichier("autre.json"), null);
});

test("codeInterdit : aucune des props listées sur le composant attendu", () => {
  const attendu = { composant: ["Toggle"], codeInterdit: ["label", "style"] };
  assert.equal(note(attendu, { composant: "Toggle", code: '<Toggle checked onChange={f} />' }).statut, "ok");
  const ko = note(attendu, { composant: "Toggle", code: '<Toggle label="Alertes" style={{ x: 1 }} />' });
  assert.equal(ko.statut, "ko");
  assert.deepEqual(ko.echecs, ["prop interdite : Toggle label", "prop interdite : Toggle style"]);
  // Une autre balise du code n'est pas visée : seul le composant attendu compte.
  assert.equal(note(attendu, { composant: "Toggle", code: '<div><Label label="x" /><Toggle /></div>' }).statut, "ok");
  // Sans composant dans la règle, le composant de la réponse sert de cible, y compris dans une alternative « ou ».
  assert.equal(note({ codeInterdit: ["label"] }, { composant: "Toggle", code: '<Toggle label="x" />' }).statut, "ko");
  assert.equal(note({ ou: [{ composant: ["Toggle"], codeInterdit: ["label"] }, { composant: ["Switch"] }] }, { composant: "Toggle", code: "<Toggle />" }).statut, "ok");
});

test("signature ne reprend que ce que l'attendu note", () => {
  const attendu = { composant: ["Link"], props: { variant: ["a"] } };
  const a = { composant: "Link", props: { variant: "a", href: "/x", id: "1" }, affiche: true };
  const b = { composant: "Link", props: { variant: "a", href: "/y" }, affiche: false };
  assert.equal(signature(a, attendu), signature(b, attendu));
  assert.notEqual(signature(a, attendu), signature({ ...a, props: { variant: "b" } }, attendu));
  assert.notEqual(signature(a, attendu), signature({ ...a, composant: "Button" }, attendu));
  // Sans attendu, la signature garde toutes les props.
  assert.notEqual(signature(a), signature(b));
  // Une demande qui attend un signalement compare ce signalement, pas les props.
  const sans = { signale: true };
  assert.equal(signature({ ...a, nonDocumente: "x" }, sans), signature({ ...b, composant: "Button", nonDocumente: "y" }, sans));
  assert.notEqual(signature({ ...a, nonDocumente: "x" }, sans), signature({ ...a, nonDocumente: null }, sans));
});
