// Construction des consignes à partir du gabarit consigne.md.
import { readFileSync } from "node:fs";
import path from "node:path";

// Rend { avec, sans } : le texte de chaque partie du gabarit, introduite par une ligne « # avec » ou « # sans ».
export function lireGabarit(chemin) {
  const texte = readFileSync(chemin, "utf8");
  const parties = {};
  const re = /^# (avec|sans)[ \t]*\n([\s\S]*?)(?=^# (?:avec|sans)[ \t]*$|(?![\s\S]))/gm;
  for (const m of texte.matchAll(re)) parties[m[1]] = m[2].trim() + "\n";
  for (const c of ["avec", "sans"]) if (!parties[c]) throw new Error(`Gabarit invalide : la partie « # ${c} » manque dans ${chemin}`);
  return parties;
}

// Lit les fiches (chemins relatifs à `racine`) et rend le bloc des balises <fiche>.
export function blocFiches(chemins, racine) {
  return chemins.map((c) => {
    let contenu;
    try {
      contenu = readFileSync(path.resolve(racine, c), "utf8");
    } catch (e) {
      throw new Error(`Fiche illisible : ${path.resolve(racine, c)} (${e.code ?? e.message}). Les chemins sont relatifs à --racine (${racine}).`);
    }
    return `<fiche nom="${path.basename(c)}">\n${contenu.trimEnd()}\n</fiche>`;
  }).join("\n\n");
}

export function construireConsigne(gabarit, condition, { test, demandes, racine }) {
  const liste = demandes.map((d) => `${d.id}. « ${d.demande} »`).join("\n");
  const fiches = condition === "avec" ? blocFiches([...test.fiches, ...(test.voisines ?? [])], racine) : "";
  // Les valeurs sont insérées par fonction, pour que « $& » ou « $1 » dans une fiche reste littéral.
  return gabarit[condition]
    .replace(/\{\{FICHES\}\}/g, () => fiches)
    .replace(/\{\{N\}\}/g, () => String(demandes.length))
    .replace(/\{\{DEMANDES\}\}/g, () => liste);
}
