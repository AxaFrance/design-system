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

const AIDE = `Usage : node noter.mjs --test tests/button.json --reponses <dossier> [--api <fichier>]... [--notes <fichier>] [--sortie <dossier>]

Note les réponses <modele>-<condition>-<passage>.json du dossier --reponses contre la grille du fichier de test,
et écrit notes.json et rapport.md.

  --test      fichier de test (obligatoire)
  --reponses  dossier des réponses (obligatoire)
  --api       sortie JSON de lire-storybook.mjs ou de lire-plugin-copilot.mjs, pour contrôler le code (répétable). Sans lui, les demandes "codeValide" restent "non vérifié"
  --notes     JSON des réponses notées à la main : une liste, ou { "notes": [...] }, de { id, modele, condition, passage, juste, motif }. Une réponse "aLaMain" sans note reste "à noter" dans le rapport
  --sortie    dossier de notes.json et rapport.md (défaut : le dossier parent de --reponses s'il s'appelle "reponses", sinon --reponses)
  --aide      affiche cette aide
`;

export function noterDossier({ test, dossierReponses, api = null, notesAMain = [] }) {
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
  const inconnues = [];
  for (const n of notesAMain) {
    const r = resultats.find((x) => x.id === n.id && x.modele === n.modele && x.condition === n.condition && x.passage === n.passage);
    if (!r || r.statut !== "a-noter") { inconnues.push({ id: n.id, modele: n.modele, condition: n.condition, passage: n.passage }); continue; }
    r.statut = n.juste ? "ok" : "ko";
    r.echecs = n.juste ? [] : [`noté à la main : ${n.motif}`];
    r.noteALaMain = n.motif;
  }
  const notes = construireNotes(test, resultats, illisibles, ids);
  notes.notesInconnues = inconnues;
  return { notes, rapport: ecrireRapport(test, notes) };
}

export function lireNotesAMain(fichier) {
  const brut = JSON.parse(readFileSync(fichier, "utf8"));
  const liste = Array.isArray(brut) ? brut : brut.notes;
  if (!Array.isArray(liste)) throw new Error(`${fichier} : attendu une liste, ou un objet avec une clé "notes".`);
  liste.forEach((n, i) => {
    const ou = `${fichier}, note ${i + 1}`;
    if (!Number.isInteger(n?.id) || typeof n.modele !== "string" || !["avec", "sans"].includes(n.condition) || !Number.isInteger(n.passage)) {
      throw new Error(`${ou} : id, modele, condition (avec ou sans) et passage sont obligatoires.`);
    }
    if (typeof n.juste !== "boolean") throw new Error(`${ou} : "juste" doit valoir true ou false.`);
    if (typeof n.motif !== "string" || !n.motif.trim()) throw new Error(`${ou} : "motif" est obligatoire.`);
  });
  return liste;
}

function main() {
  const { values } = parseArgs({
    options: { test: { type: "string" }, reponses: { type: "string" }, api: { type: "string", multiple: true }, notes: { type: "string" }, sortie: { type: "string" }, aide: { type: "boolean" } },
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
    const notesAMain = values.notes ? lireNotesAMain(path.resolve(values.notes)) : [];
    const { notes, rapport } = noterDossier({ test, dossierReponses: reponses, api, notesAMain });
    const sortie = path.resolve(values.sortie ?? (path.basename(reponses) === "reponses" ? path.dirname(reponses) : reponses));
    mkdirSync(sortie, { recursive: true });
    writeFileSync(path.join(sortie, "notes.json"), JSON.stringify(notes, null, 2));
    writeFileSync(path.join(sortie, "rapport.md"), rapport);
    console.log(`Notes écrites dans ${path.join(sortie, "notes.json")} et ${path.join(sortie, "rapport.md")}`);
    if (notes.aNoter.length) console.log(`${notes.aNoter.length} réponse(s) restent à noter à la main : voir le rapport.`);
    if (notes.notesInconnues.length) console.log(`${notes.notesInconnues.length} note(s) à la main ne correspondent à aucune réponse à noter : voir le rapport.`);
    if (notes.illisibles.length) console.log(`${notes.illisibles.length} fichier(s) illisible(s) : voir le rapport.`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}

import { fileURLToPath } from "node:url";
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
