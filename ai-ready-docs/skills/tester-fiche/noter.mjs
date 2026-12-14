#!/usr/bin/env node
// Note les réponses d'un test de fiche contre la grille du fichier de test.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { lireTest } from "./lib/fichier-test.mjs";
import { chargerApi } from "./lib/jsx.mjs";
import { lireReponses, lireNomDeFichier } from "./lib/lecture.mjs";
import { noterReponse, signature } from "./lib/notation.mjs";
import { construireNotes, ecrireRapport } from "./lib/rapport.mjs";

const AIDE = `Usage : node noter.mjs --test tests/button.json --reponses <dossier> [--api <fichier>]... [--sortie <dossier>]

Note les réponses <modele>-<condition>-<passage>.json du dossier --reponses contre la grille du fichier de test,
et écrit notes.json et rapport.md.

  --test      fichier de test (obligatoire)
  --reponses  dossier des réponses (obligatoire)
  --api       sortie JSON de lire-storybook.mjs ou de lire-plugin-copilot.mjs, pour contrôler le code (répétable). Sans lui, les demandes "codeValide" restent "non vérifié"
  --sortie    dossier de notes.json et rapport.md (défaut : le dossier parent de --reponses s'il s'appelle "reponses", sinon --reponses)
  --aide      affiche cette aide
`;

export function noterDossier({ test, dossierReponses, api = null }) {
  const illisibles = [];
  const lus = [];
  for (const fichier of readdirSync(dossierReponses).filter((f) => f.endsWith(".json")).sort()) {
    const nom = lireNomDeFichier(fichier);
    if (!nom) { illisibles.push({ fichier, raison: "nom inattendu, attendu <modele>-<avec|sans>-<passage>.json" }); continue; }
    try {
      lus.push({ ...nom, reponses: lireReponses(readFileSync(path.join(dossierReponses, fichier), "utf8")) });
    } catch (e) {
      illisibles.push({ fichier, raison: e.message });
    }
  }
  // Seules les demandes qui ont reçu au moins une réponse sont notées : un test lancé avec --demandes n'en oublie pas.
  const ids = test.demandes.map((d) => d.id).filter((id) => lus.some((l) => l.reponses.some((r) => r.id === id)));
  const resultats = [];
  for (const l of lus) {
    for (const d of test.demandes.filter((x) => ids.includes(x.id))) {
      const reponse = [...l.reponses].reverse().find((r) => r.id === d.id) ?? null;
      const note = noterReponse(d, reponse, { api });
      resultats.push({ modele: l.modele, condition: l.condition, passage: l.passage, id: d.id, ...note, signature: signature(reponse, d.attendu), reponse });
    }
  }
  const notes = construireNotes(test, resultats, illisibles, ids);
  return { notes, rapport: ecrireRapport(test, notes) };
}

function main() {
  const { values } = parseArgs({
    options: { test: { type: "string" }, reponses: { type: "string" }, api: { type: "string", multiple: true }, sortie: { type: "string" }, aide: { type: "boolean" } },
  });
  if (values.aide) return console.log(AIDE);
  if (!values.test || !values.reponses) {
    console.error("Il manque --test ou --reponses.\n\n" + AIDE);
    process.exit(2);
  }
  try {
    const test = lireTest(values.test);
    const api = values.api?.length ? chargerApi(values.api) : null;
    const reponses = path.resolve(values.reponses);
    const { notes, rapport } = noterDossier({ test, dossierReponses: reponses, api });
    const sortie = path.resolve(values.sortie ?? (path.basename(reponses) === "reponses" ? path.dirname(reponses) : reponses));
    mkdirSync(sortie, { recursive: true });
    writeFileSync(path.join(sortie, "notes.json"), JSON.stringify(notes, null, 2));
    writeFileSync(path.join(sortie, "rapport.md"), rapport);
    console.log(`Notes écrites dans ${path.join(sortie, "notes.json")} et ${path.join(sortie, "rapport.md")}`);
    if (notes.illisibles.length) console.log(`${notes.illisibles.length} fichier(s) illisible(s) : voir le rapport.`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}

import { fileURLToPath } from "node:url";
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
