#!/usr/bin/env node
// Lit l'API des composants dans le plugin Copilot de Canopée (plugins/canopee-prospect-client) : pour chaque titre
// « ## Composant » suivi d'un bloc « ### Props », les noms des props et les valeurs écrites entre guillemets.
// Storybook ne liste pas toujours toutes les props (par exemple loading pour Button) : ce fichier les complète.
// Sortie au même format que lire-storybook.mjs, sous forme de liste : [{ titre, source, stories: [{ id, nom, argTypes, initialArgs }] }].
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const REFERENCES_PAR_DEFAUT = path.resolve(ICI, "../../../plugins/canopee-prospect-client/skills/canopee-prospect-client/references");

const AIDE = `lire-plugin-copilot.mjs : lit les props de chaque composant dans le plugin Copilot de Canopée.

Options :
  --references <dossier>   Dossier des pages du plugin. (défaut : ${REFERENCES_PAR_DEFAUT})
  --ref <ref>              Lit le plugin dans cette version du repo, par exemple origin/main, au lieu des fichiers du dossier.
                           Le plugin évolue sur main : une branche de travail peut avoir du retard.
  --composant <Nom>        Ne garde que ce composant. Répétable.
  --sortie <fichier.json>  Écrit le résultat dans ce fichier au lieu de l'afficher.
  --aide                   Affiche cette aide.

Exemple :
  node lire-plugin-copilot.mjs --composant Button --composant ClickIcon --sortie api-plugin.json`;

// Lit le premier bloc de code qui suit « ### Props » dans la section d'un composant.
export function lireProps(section) {
  const debut = section.search(/^###\s+Props\b/m);
  if (debut < 0) return null;
  const bloc = section.slice(debut).match(/```[a-z]*\n([\s\S]*?)```/);
  if (!bloc) return null;
  const argTypes = {};
  let derniere = null;
  for (const ligne of bloc[1].split("\n")) {
    const prop = ligne.match(/^\s*("?)([A-Za-z_][\w-]*)\1\??\s*:/);
    if (prop && !/^\s*(type|interface|export|import|const)\b/.test(ligne)) {
      derniere = prop[2];
      argTypes[derniere] = argTypes[derniere] ?? {};
      ajouterOptions(argTypes[derniere], ligne.slice(prop[0].length));
    } else if (derniere && /^\s*\/\/\s*\|/.test(ligne)) {
      // Une ligne de commentaire qui continue la liste des valeurs de la prop précédente.
      ajouterOptions(argTypes[derniere], ligne);
    } else if (!/^\s*\/\//.test(ligne)) {
      derniere = null;
    }
  }
  return argTypes;
}

// Les valeurs d'une union de chaînes, écrites dans le type ou dans le commentaire : "primary" | "secondary".
// Le texte entre parenthèses, comme « (défaut: "S") », ne compte pas.
function ajouterOptions(argType, texte) {
  const sansParentheses = texte.replace(/\([^)]*\)/g, "");
  const valeurs = [...sansParentheses.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const union = /"[^"]+"\s*\|/.test(sansParentheses) || /\|\s*"[^"]+"/.test(sansParentheses);
  if (!union || !valeurs.length) return;
  argType.options = [...new Set([...(argType.options ?? []), ...valeurs])];
}

// Les pages du plugin, lues dans le dossier, ou dans une version du repo avec git quand ref est donnée.
function lirePages(dossier, ref) {
  if (!ref) return readdirSync(dossier).filter((f) => f.endsWith(".md")).sort().map((f) => [f, readFileSync(path.join(dossier, f), "utf8")]);
  const racine = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: dossier, encoding: "utf8" }).trim();
  // Les chemins donnés à git partent de la racine du repo.
  const git = (...args) => execFileSync("git", args, { cwd: racine, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const relatif = path.relative(racine, dossier);
  return git("ls-tree", "--name-only", ref, "--", `${relatif}/`).split("\n").filter((f) => f.endsWith(".md")).sort()
    .map((f) => [path.basename(f), git("show", `${ref}:${f}`)]);
}

export function lireReferences(dossier, ref) {
  const resultat = [];
  for (const [fichier, texte] of lirePages(dossier, ref)) {
    const sections = texte.split(/^(?=##\s+[^#])/m).filter((s) => /^##\s+[^#]/.test(s));
    for (const section of sections) {
      // Le nom est le premier mot du titre : « ## Checkbox (bas niveau) » donne Checkbox.
      const nom = section.match(/^##\s+([A-Z][A-Za-z0-9]*)/m)?.[1];
      const argTypes = lireProps(section);
      if (!argTypes || !nom) continue;
      resultat.push({ titre: nom, source: `plugin Copilot, ${ref ? `${ref}:` : ""}${fichier}`, fichier, stories: [{ id: "plugin-copilot", nom: "Props", argTypes, initialArgs: {} }] });
    }
  }
  return resultat;
}

// Avertissements pour les composants dont aucune prop n'a été lue, par exemple quand le type de props est un
// Omit<InputHTMLAttributes…> : la page du plugin les décrit, mais le script ne peut pas les lire.
export function avertissementsSansProps(api) {
  return api
    .filter((a) => a.stories.every((s) => Object.keys(s.argTypes).length === 0))
    .map((a) => `Aucune prop lue pour ${a.titre} : ouvrir sa page du plugin Copilot, ${a.fichier}, et lire ses props à la main.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values: v } = parseArgs({
    options: { references: { type: "string" }, ref: { type: "string" }, composant: { type: "string", multiple: true }, sortie: { type: "string" }, aide: { type: "boolean" } },
  });
  if (v.aide) {
    console.log(AIDE);
  } else {
    let api = lireReferences(path.resolve(v.references ?? REFERENCES_PAR_DEFAUT), v.ref);
    if (v.composant?.length) {
      const absents = v.composant.filter((c) => !api.some((a) => a.titre === c));
      if (absents.length) console.error(`Absent du plugin Copilot : ${absents.join(", ")}`);
      api = api.filter((a) => v.composant.includes(a.titre));
    }
    for (const avertissement of avertissementsSansProps(api)) console.error(avertissement);
    const json = JSON.stringify(api, null, 2) + "\n";
    if (v.sortie) {
      writeFileSync(v.sortie, json);
      console.log(`${api.length} composant(s) lus, écrits dans ${v.sortie}`);
    } else {
      process.stdout.write(json);
    }
  }
}
