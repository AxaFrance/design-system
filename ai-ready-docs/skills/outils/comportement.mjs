#!/usr/bin/env node
// Rejoue des contrôles de comportement et d'accessibilité sur le Storybook (clavier, clic, survol).
import fs from "node:fs";
import path from "node:path";
import { echec, lireOptions } from "./lib/cli.mjs";
import { jouerControle, utiliseUnToken, validerControles } from "./lib/comportement.mjs";
import { lancerNavigateur } from "./lib/navigateur.mjs";
import { SessionStorybook, STORYBOOK_DEFAUT } from "./lib/storybook.mjs";
import { chargerResolver, construireTokens, contexteTypographie, TOKENS_DEFAUT } from "./lib/tokens.mjs";

const opts = lireOptions({
  nom: "comportement.mjs",
  resume: "rejoue des contrôles écrits d'après les rubriques Comportement et Accessibilité de la fiche, et écrit comportement.md.",
  options: {
    controles: { type: "string", requis: true, valeur: "fichier.json", description: "Liste des contrôles à rejouer." },
    sortie: { type: "string", requis: true, valeur: "dossier", description: "Dossier où écrire comportement.md." },
    storybook: { type: "string", valeur: "url", defaut: STORYBOOK_DEFAUT, description: "Adresse de base du Storybook." },
    tokens: { type: "string", valeur: "chemin|url", defaut: TOKENS_DEFAUT, description: "Fichier resolver des design tokens, pour les valeurs « token:<nom Figma> »." },
  },
  exemple: "node comportement.mjs --controles button-controles.json --sortie sortie",
});

let navigateur;
try {
  if (!fs.existsSync(opts.controles)) echec(`fichier de contrôles introuvable : ${opts.controles}`);
  let controles;
  try {
    controles = JSON.parse(fs.readFileSync(opts.controles, "utf8"));
  } catch (e) {
    echec(`le fichier de contrôles n'est pas du JSON valide : ${e.message}`);
  }
  const erreurs = validerControles(controles);
  if (erreurs.length) echec(`le fichier de contrôles est invalide :\n- ${erreurs.join("\n- ")}`);
  const tokens = controles.some(utiliseUnToken)
    ? construireTokens(await chargerResolver(opts.tokens), contexteTypographie({}, 1280)).tokens
    : undefined;
  navigateur = await lancerNavigateur();
  const session = new SessionStorybook(navigateur, opts.storybook);
  await session.demarrer();
  const lignes = [];
  for (const c of controles) {
    try {
      // Page neuve à chaque contrôle : le focus et le survol ne gardent rien du précédent.
      await session.ouvrirStory(c.story, { force: true });
      await session.poserArgs(c.args || {});
      const r = await jouerControle(session, c, await session.racine(), { tokens });
      lignes.push({ nom: c.nom, ok: r.ok, texte: [...r.obtenu.map((v) => `${v.ok ? "ok" : "ko"} : ${v.texte}`), ...r.notes.map((n) => `note : ${n}`)].join(" ; ") });
    } catch (e) {
      lignes.push({ nom: c.nom, ok: false, texte: `erreur : ${e.message.split("\n")[0]}` });
    }
    console.log(`${lignes.at(-1).ok ? "ok" : "ko"}  ${c.nom}`);
  }
  await session.fermer();
  const ok = lignes.filter((l) => l.ok).length;
  const md = ["# Comportement", "", `${ok} contrôle(s) réussi(s) sur ${lignes.length}.`, "", "| Contrôle | Statut | Obtenu |", "| --- | --- | --- |",
    ...lignes.map((l) => `| ${l.nom.replaceAll("|", "\\|")} | ${l.ok ? "ok" : "ko"} | ${l.texte.replaceAll("|", "\\|")} |`), ""].join("\n");
  fs.mkdirSync(path.resolve(opts.sortie), { recursive: true });
  fs.writeFileSync(path.join(path.resolve(opts.sortie), "comportement.md"), md);
} catch (e) {
  echec(e.message);
} finally {
  await navigateur?.close();
}
