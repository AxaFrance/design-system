#!/usr/bin/env node
// Range les captures PNG (échelle 2) de chaque variante d'un composant sous le nom de la variante, pour diff-pixels.mjs.
// Deux sources : les images exportées par le bridge de Figma Console (--bridge et --variantes), ou l'API REST de Figma.
import fs from "node:fs";
import path from "node:path";
import { echec, lireOptions } from "./lib/cli.mjs";
import { chargerFiche, lireFiltre, passeLeFiltre } from "./lib/fiche.mjs";
import { lireNomVariante, FigmaApi, rangerImagesBridge } from "./lib/figma.mjs";
import { ordreCles, slugVariante } from "./lib/slug.mjs";

const opts = lireOptions({
  nom: "capturer-figma.mjs",
  resume: "range les captures PNG de chaque variante sous le nom de la variante. Avec --bridge et --variantes, les images viennent du bridge de Figma Console. Sinon, le script les exporte avec l'API REST de Figma et le jeton de la variable d'environnement FIGMA_ACCESS_TOKEN.",
  options: {
    bridge: { type: "string", valeur: "dossier", description: "Dossier des PNG exportés par figma_export_assets, avec fileName {id}, format PNG et scale 2." },
    variantes: { type: "string", valeur: "fichier.json", description: "Résultat de figma/lister-variantes.js : la liste des variantes avec leur id." },
    fiche: { type: "string", requis: true, valeur: "dossier", description: "Dossier de la fiche, qui contient <nom>.json." },
    sortie: { type: "string", requis: true, valeur: "dossier", description: "Dossier de sortie : les images vont dans <sortie>/figma/." },
    filtre: { type: "string", valeur: "cle=val,cle=val", description: "N'exporte que les variantes qui correspondent." },
  },
  exemple: 'FIGMA_ACCESS_TOKEN=… node capturer-figma.mjs --fiche ../../b2c/composants/button --sortie ./sortie --filtre "hierarchy=primary,state=default"',
});

// Les images du bridge s'appellent <id>@2x.png, avec un tiret à la place des deux-points de l'id.
function depuisBridge(fiche, ordre, voulues, dossier) {
  if (!opts.variantes) echec("--bridge demande aussi --variantes, le résultat de figma/lister-variantes.js.");
  const liste = JSON.parse(fs.readFileSync(opts.variantes, "utf8"));
  const variantes = liste.variantes ?? liste.result?.variantes ?? liste;
  if (!Array.isArray(variantes)) echec(`--variantes : liste de variantes introuvable dans ${opts.variantes}.`);
  const { fait, absentes } = rangerImagesBridge({ variantes, ordre, voulues, brut: path.resolve(opts.bridge), dossier });
  console.log(`${fait} image(s) rangées dans ${dossier}.`);
  // Seules les variantes du filtre sont signalées : celles que --filtre exclut n'ont pas à avoir d'image.
  if (absentes.length) console.warn(`${absentes.length} variante(s) du filtre sans image dans ${path.resolve(opts.bridge)}, par exemple : ${absentes.slice(0, 3).join(" ; ")}`);
}

try {
  if (opts.bridge) {
    const fiche = chargerFiche(opts.fiche);
    const ordre = ordreCles(fiche);
    const filtre = lireFiltre(opts.filtre);
    const voulues = new Map(fiche.variants.filter((v) => passeLeFiltre(v.values, filtre)).map((v) => [slugVariante(v.values, ordre), v.values]));
    const dossier = path.join(path.resolve(opts.sortie), "figma");
    fs.mkdirSync(dossier, { recursive: true });
    depuisBridge(fiche, ordre, voulues, dossier);
    process.exit(0);
  }
  const jeton = process.env.FIGMA_ACCESS_TOKEN;
  if (!jeton) echec("la variable d'environnement FIGMA_ACCESS_TOKEN est absente. Crée un jeton d'accès personnel dans Figma (Réglages, Sécurité) et lance la commande avec FIGMA_ACCESS_TOKEN=…");
  const fiche = chargerFiche(opts.fiche);
  const cle = fiche.meta?.figmaKey;
  if (!cle) echec("la fiche n'a pas de meta.figmaKey : impossible de retrouver le composant dans Figma.");
  const filtre = lireFiltre(opts.filtre);
  const ordre = ordreCles(fiche);
  const voulues = new Map(fiche.variants.filter((v) => passeLeFiltre(v.values, filtre)).map((v) => [slugVariante(v.values, ordre), v.values]));
  const dossier = path.join(path.resolve(opts.sortie), "figma");
  fs.mkdirSync(dossier, { recursive: true });

  const api = new FigmaApi(jeton);
  const { fileKey, nodeId } = await api.trouverEnsemble(cle);
  console.log(`Ensemble de variantes trouvé : fichier ${fileKey}, nœud ${nodeId}.`);
  const enfants = await api.variantes(fileKey, nodeId);
  const aExporter = [];
  const inconnues = [];
  for (const n of enfants) {
    const valeurs = lireNomVariante(n.name);
    const slug = slugVariante(valeurs, ordre);
    if (voulues.has(slug)) aExporter.push({ id: n.id, slug });
    else if (!Object.keys(filtre).length) inconnues.push(n.name);
  }
  const trouves = new Set(aExporter.map((a) => a.slug));
  const manquantes = [...voulues.keys()].filter((s) => !trouves.has(s));
  console.log(`${aExporter.length} variante(s) à exporter sur ${enfants.length} dans Figma.`);
  let fait = 0;
  for (let i = 0; i < aExporter.length; i += 50) {
    const lot = aExporter.slice(i, i + 50);
    const urls = await api.images(fileKey, lot.map((l) => l.id));
    for (const l of lot) {
      const url = urls[l.id];
      if (!url) {
        console.warn(`Pas d'image pour ${l.slug}.`);
        continue;
      }
      fs.writeFileSync(path.join(dossier, `${l.slug}.png`), await api.telecharger(url));
      fait++;
      if (fait % 10 === 0 || fait === aExporter.length) process.stderr.write(`${fait}/${aExporter.length} images\n`);
    }
  }
  console.log(`${fait} image(s) écrites dans ${dossier}.`);
  if (manquantes.length) console.warn(`${manquantes.length} variante(s) de la fiche introuvables dans Figma, par exemple : ${manquantes.slice(0, 3).join(" ; ")}`);
  if (inconnues.length) console.warn(`${inconnues.length} variante(s) de Figma absentes de la fiche, par exemple : ${inconnues.slice(0, 3).join(" ; ")}`);
} catch (e) {
  echec(e.message);
}
