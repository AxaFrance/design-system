#!/usr/bin/env node
// Liste les stories d'un titre du Storybook et leurs arguments (nom, type, contrôle, options, défaut).
import fs from "node:fs";
import path from "node:path";
import { echec, lireOptions } from "./lib/cli.mjs";
import { lancerNavigateur } from "./lib/navigateur.mjs";
import { chargerIndex, decrireArgTypes, pageDocsDuTitre, resoudreTitre, SessionStorybook, STORYBOOK_DEFAUT, storiesDuTitre } from "./lib/storybook.mjs";

const opts = lireOptions({
  nom: "lire-storybook.mjs",
  resume: "liste les stories d'un titre Storybook et, pour chacune, ses arguments (argTypes) et ses valeurs initiales.",
  options: {
    titre: { type: "string", valeur: "titre", description: "Titre Storybook, par exemple « Components/Button ». Obligatoire sans --html." },
    html: { type: "string", valeur: "storyId", description: "Affiche le HTML de la racine de cette story (par exemple components-button--playground), pour écrire les sélecteurs des calques." },
    args: { type: "string", valeur: "json", description: "Avec --html : les args à poser, en JSON, par exemple '{\"loading\":true}'." },
    storybook: { type: "string", valeur: "url", defaut: STORYBOOK_DEFAUT, description: "Adresse de base du Storybook." },
    sortie: { type: "string", valeur: "fichier.json", description: "Écrit le résultat dans ce fichier au lieu de l'afficher." },
  },
  exemple: 'node lire-storybook.mjs --titre "Components/Button" --sortie button-storybook.json\n  node lire-storybook.mjs --html components-button--playground --args \'{"loading":true}\'',
});

let navigateur;
try {
  if (opts.html) {
    let args = {};
    if (opts.args) {
      try {
        args = JSON.parse(opts.args);
      } catch (e) {
        echec(`--args n'est pas du JSON valide : ${e.message}`);
      }
    }
    navigateur = await lancerNavigateur();
    const session = new SessionStorybook(navigateur, opts.storybook);
    await session.demarrer();
    console.log(await session.html(opts.html, args));
    await session.fermer();
    await navigateur.close();
    process.exit(0);
  }
  if (!opts.titre) echec("--titre est obligatoire, sauf avec --html.");
  if (opts.args) echec("--args ne sert qu'avec --html.");
  const entrees = await chargerIndex(opts.storybook);
  const trouve = resoudreTitre(entrees, opts.titre);
  const titreReel = trouve?.titre ?? opts.titre;
  if (trouve?.approche) console.error(`Aucun titre exact pour « ${opts.titre} » : utilisation de « ${trouve.titre} ».`);
  const stories = storiesDuTitre(entrees, titreReel);
  if (!stories.length) {
    const proches = [...new Set(entrees.map((e) => e.title))].filter((t) => t.toLowerCase().includes(opts.titre.split("/").pop().toLowerCase())).slice(0, 8);
    echec(`Aucune story pour le titre « ${opts.titre} ».${proches.length ? ` Titres proches : ${proches.join(", ")}.` : ""}`);
  }
  navigateur = await lancerNavigateur();
  const session = new SessionStorybook(navigateur, opts.storybook);
  await session.demarrer();
  const resultat = { storybook: opts.storybook, titre: opts.titre, docs: pageDocsDuTitre(entrees, titreReel), stories: [] };
  for (const s of stories) {
    await session.ouvrirStory(s.id, { force: true });
    const rendu = await session.page.evaluate(() => document.querySelector("#storybook-root > *, #root > *")?.outerHTML.slice(0, 300) ?? null);
    resultat.stories.push({ id: s.id, nom: s.name, initialArgs: session.initialArgs, argTypes: decrireArgTypes(session.argTypes, session.initialArgs), rendu });
  }
  await session.fermer();
  const texte = JSON.stringify(resultat, null, 2);
  if (opts.sortie) {
    fs.mkdirSync(path.dirname(path.resolve(opts.sortie)), { recursive: true });
    fs.writeFileSync(opts.sortie, `${texte}\n`);
    console.log(`${resultat.stories.length} story(s) lues, écrites dans ${opts.sortie}`);
  } else console.log(texte);
} catch (e) {
  echec(e.message);
} finally {
  await navigateur?.close();
}
