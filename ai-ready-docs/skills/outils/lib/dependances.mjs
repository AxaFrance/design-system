// Graphe de dépendances entre les JSON de fiches (structure.uses).
import fs from "node:fs";
import path from "node:path";

function parcourir(dossier, sortie) {
  for (const e of fs.readdirSync(dossier, { withFileTypes: true })) {
    const p = path.join(dossier, e.name);
    if (e.isDirectory()) parcourir(p, sortie);
    else if (e.name.endsWith(".json")) sortie.push(p);
  }
}

// Tous les JSON de composant sous la racine : { nom, uses, json, md }.
export function lireJsonDeFiches(racine) {
  if (!fs.existsSync(racine)) throw new Error(`Dossier introuvable : ${racine}`);
  const fichiers = [];
  parcourir(racine, fichiers);
  const fiches = [];
  for (const f of fichiers) {
    let j;
    try {
      j = JSON.parse(fs.readFileSync(f, "utf8"));
    } catch {
      continue;
    }
    if (!j?.meta?.name || !j.structure) continue;
    const md = f.replace(/\.json$/, ".md");
    fiches.push({ nom: j.meta.name, uses: j.structure.uses || [], json: f, md: fs.existsSync(md) ? md : null });
  }
  return fiches;
}

export function analyserDependances(fiches, composant, racine = "") {
  const cible = fiches.find((f) => f.nom.toLowerCase() === composant.toLowerCase());
  if (!cible) return null;
  const rel = (p) => (p ? path.relative(racine, p) || p : null);
  const parNom = new Map(fiches.map((f) => [f.nom, f]));
  const utilise = cible.uses.map((n) => ({ nom: n, fiche: rel(parNom.get(n)?.md), json: rel(parNom.get(n)?.json) }));
  const utilisePar = fiches
    .filter((f) => f.nom !== cible.nom && f.uses.includes(cible.nom))
    .map((f) => ({ nom: f.nom, fiche: rel(f.md), json: rel(f.json) }))
    .sort((a, b) => a.nom.localeCompare(b.nom));
  return { composant: cible.nom, fiche: rel(cible.md), utilise, utilisePar };
}

export function rendreMarkdown(r) {
  const liste = (l) => (l.length ? l.map((d) => `- ${d.nom} : ${d.fiche ? `\`${d.fiche}\`` : d.json ? "pas de fiche Markdown, JSON seul" : "pas de fiche (asset ou composant hors des fiches)"}`).join("\n") : "Aucun.");
  return `# Dépendances de ${r.composant}\n\n## Utilise\n\n${liste(r.utilise)}\n\n## Utilisé par\n\n${liste(r.utilisePar)}\n`;
}
