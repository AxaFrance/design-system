#!/usr/bin/env node
// Dépendances d'un composant : ceux qu'il utilise et ceux qui l'utilisent, d'après structure.uses.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { echec, lireOptions } from "./lib/cli.mjs";
import { analyserDependances, lireJsonDeFiches, rendreMarkdown } from "./lib/dependances.mjs";

const ici = path.dirname(fileURLToPath(import.meta.url));
const opts = lireOptions({
  nom: "dependances.mjs",
  resume: "liste les composants qu'un composant utilise et ceux qui l'utilisent, avec le chemin de leur fiche.",
  options: {
    composant: { type: "string", requis: true, valeur: "nom", description: "Nom du composant, comme « Button »." },
    racine: { type: "string", valeur: "dossier", defaut: path.resolve(ici, "../../b2c"), description: "Dossier qui contient les JSON (composants et templates)." },
    base: { type: "string", valeur: "dossier", defaut: path.resolve(ici, "../.."), description: "Dossier dont partent les chemins affichés (le dossier ai-ready-docs)." },
    json: { type: "boolean", description: "Sortie en JSON au lieu de Markdown." },
  },
  exemple: "node dependances.mjs --composant Button",
});

try {
  const fiches = lireJsonDeFiches(opts.racine);
  if (!fiches.length) echec(`aucun JSON de composant sous ${opts.racine}.`);
  const res = analyserDependances(fiches, opts.composant, opts.base);
  if (!res) echec(`composant « ${opts.composant} » introuvable. Composants connus : ${fiches.map((f) => f.nom).sort().join(", ")}.`);
  console.log(opts.json ? JSON.stringify(res, null, 2) : rendreMarkdown(res));
} catch (e) {
  echec(e.message);
}
