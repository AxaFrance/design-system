#!/usr/bin/env node
// Compare les captures Figma et Storybook variante par variante, et classe les écarts.
import fs from "node:fs";
import path from "node:path";
import { echec, lireOptions } from "./lib/cli.mjs";
import { comparerImages, trierEcarts } from "./lib/pixels.mjs";

const opts = lireOptions({
  nom: "diff-pixels.mjs",
  resume: "compare pixel à pixel les captures Figma et Storybook de même nom, et classe les variantes de la plus éloignée à la plus proche.",
  options: {
    figma: { type: "string", requis: true, valeur: "dossier", description: "Dossier des captures Figma (<sortie de capturer-figma>/figma)." },
    storybook: { type: "string", requis: true, valeur: "dossier", description: "Dossier des captures Storybook (<sortie de comparer>/storybook)." },
    sortie: { type: "string", requis: true, valeur: "dossier", description: "Dossier de sortie : diff.md et <sortie>/diff/<variante>.png." },
    seuil: { type: "string", valeur: "0.1", defaut: "0.1", description: "Seuil de différence de couleur de pixelmatch, entre 0 et 1." },
  },
  exemple: "node diff-pixels.mjs --figma sortie/figma --storybook sortie/storybook --sortie sortie",
});

try {
  const seuil = Number(opts.seuil);
  if (!(seuil >= 0 && seuil <= 1)) echec("--seuil doit être un nombre entre 0 et 1.");
  for (const d of [opts.figma, opts.storybook]) if (!fs.existsSync(d)) echec(`dossier introuvable : ${d}`);
  const pngs = (d) => new Set(fs.readdirSync(d).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4)));
  const F = pngs(opts.figma);
  const S = pngs(opts.storybook);
  const communs = [...F].filter((s) => S.has(s));
  const dossierDiff = path.join(path.resolve(opts.sortie), "diff");
  fs.mkdirSync(dossierDiff, { recursive: true });
  const lignes = [];
  for (const slug of communs) {
    const r = comparerImages(fs.readFileSync(path.join(opts.figma, `${slug}.png`)), fs.readFileSync(path.join(opts.storybook, `${slug}.png`)), seuil);
    fs.writeFileSync(path.join(dossierDiff, `${slug}.png`), r.diff);
    lignes.push({ slug, ...r });
  }
  const triees = trierEcarts(lignes);
  const signe = (n) => (n > 0 ? `+${n}` : String(n));
  const taille = (t) => `${t[0]}×${t[1]}`;
  const md = [
    "# Écarts visuels Figma / Storybook", "",
    `${lignes.length} variante(s) comparée(s), seuil ${seuil}. Les images sont posées sur fond blanc, alignées au centre. Les écarts de largeur et de hauteur sont en pixels CSS (Storybook moins Figma). Les variantes dont la taille diffère passent en premier, car un écart de taille se cache dans le pourcentage de pixels.`, "",
    "| Variante | Taille Figma | Taille Storybook | Écart de largeur (px) | Écart de hauteur (px) | Pixels différents |", "| --- | --- | --- | --- | --- | --- |",
    ...triees.map((l) => `| \`${l.slug}\` | ${taille(l.tailleFigma)} | ${taille(l.tailleStorybook)} | ${signe(l.ecartLargeur)} | ${signe(l.ecartHauteur)} | ${l.pourcentage.toFixed(2)} % |`), "",
  ];
  const seulF = [...F].filter((s) => !S.has(s));
  const seulS = [...S].filter((s) => !F.has(s));
  md.push("## Présentes d'un seul côté", "", `Seulement dans Figma : ${seulF.length ? seulF.map((s) => `\`${s}\``).join(", ") : "aucune"}.`, "", `Seulement dans Storybook : ${seulS.length ? seulS.map((s) => `\`${s}\``).join(", ") : "aucune"}.`, "");
  fs.writeFileSync(path.join(path.resolve(opts.sortie), "diff.md"), md.join("\n"));
  console.log(`${lignes.length} comparaison(s), rapport dans ${path.join(opts.sortie, "diff.md")}.`);
} catch (e) {
  echec(e.message);
}
