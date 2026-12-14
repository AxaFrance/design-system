// Construction du rapport Markdown à partir du résultat de la comparaison (fonctions pures).

export const STATUTS_VALEURS = ["ok", "valeur", "token", "valeur-en-dur", "non-controle", "connu"];
const cell = (t) => String(t ?? "").replaceAll("|", "\\|").replaceAll("\n", " ");
const tableau = (entetes, lignes) => [`| ${entetes.join(" | ")} |`, `| ${entetes.map(() => "---").join(" | ")} |`, ...lignes.map((l) => `| ${l.map(cell).join(" | ")} |`)].join("\n");
const code = (t) => (t ? `\`${t}\`` : "");

export function compter(lignes, cle = "statut") {
  const c = {};
  for (const l of lignes) c[l[cle]] = (c[l[cle]] || 0) + 1;
  return c;
}

// Regroupe les lignes identiques d'une variante à l'autre : une ligne de rapport par écart distinct.
export function grouperEcarts(lignes) {
  const groupes = new Map();
  for (const l of lignes) {
    // Les quatre coins d'un radius identique ne font qu'une ligne.
    const sous = l.propriete === "radius" ? "" : l.sous;
    const cle = JSON.stringify([l.calque, l.propriete, sous, l.token, l.valeurAttendue, l.variableCode, l.valeurCalculee, l.statut, l.raison ?? ""]);
    if (!groupes.has(cle)) groupes.set(cle, { ...l, sous, variantes: [] });
    const g = groupes.get(cle);
    if (!g.variantes.includes(l.variante)) g.variantes.push(l.variante);
  }
  return [...groupes.values()].sort((a, b) => b.variantes.length - a.variantes.length);
}

export function lireSlug(slug) {
  return Object.fromEntries(slug.split(",").map((p) => [p.slice(0, p.indexOf("=")), p.slice(p.indexOf("=") + 1)]));
}

// L'ensemble de référence d'un libellé : les variantes contrôlées (valeurs) ou toutes celles de la fiche (couverture).
// Un groupe ne se décrit que par ce qui le distingue de cet ensemble.
let univers = { slugs: [], valeurs: {}, nom: "toutes celles contrôlées" };
function definirUnivers(slugs, nom = "toutes celles contrôlées") {
  univers = { slugs: [...new Set(slugs)], valeurs: {}, nom };
  for (const sl of univers.slugs) for (const [k, v] of Object.entries(lireSlug(sl))) (univers.valeurs[k] ||= new Set()).add(v);
}

export function libelleVariantes(vs) {
  if (vs.length === 1) return code(vs[0]);
  const parCle = {};
  for (const sl of vs) for (const [k, v] of Object.entries(lireSlug(sl))) (parCle[k] ||= new Set()).add(v);
  const traits = Object.entries(parCle)
    .filter(([k, set]) => univers.valeurs[k] && set.size < univers.valeurs[k].size)
    .map(([k, set]) => `${k}=${[...set].join("|")}`);
  // « Toutes celles » n'est vrai que si le groupe couvre tout l'ensemble de référence.
  const touteLEnsemble = new Set(vs).size === univers.slugs.length && vs.every((v) => univers.slugs.includes(v));
  return `${vs.length} variantes${traits.length ? ` : ${traits.join(", ")}` : touteLEnsemble ? `, ${univers.nom}` : ""}`;
}

function tableauEcarts(lignes, max = 300, avecRaison = false) {
  const groupes = grouperEcarts(lignes);
  const entetes = ["Variante", "Calque", "Propriété", "Token Figma", "Valeur attendue", "Variable du code", "Valeur calculée", "Statut"];
  if (avecRaison) entetes.push("Raison");
  const corps = groupes.slice(0, max).map((g) => [libelleVariantes(g.variantes), code(g.calque), code(g.sous || g.propriete), code(g.token), g.valeurAttendue, code(g.variableCode), g.valeurCalculee, g.statut, ...(avecRaison ? [g.raison] : [])]);
  let t = tableau(entetes, corps);
  if (groupes.length > max) t += `\n\n${groupes.length - max} écarts distincts de plus ne sont pas listés : voir resultat.json.`;
  return t;
}

export function construireRapport(r) {
  const o = [];
  const { meta } = r;
  definirUnivers(r.variantes.map((v) => v.slug));
  o.push(`# Recette de ${meta.composant}`, "");
  o.push(`- Fiche : version ${meta.versionFiche}, code Canopée ${meta.codeVersion ?? "inconnu"}.`);
  o.push(`- Storybook : ${meta.storybook}`);
  o.push(`- Tokens : ${meta.tokens}`);
  o.push(`- Variantes de la fiche : ${r.couverture.length}${meta.filtre ? `, dont ${r.variantesControlees} contrôlées avec le filtre « ${meta.filtre} »` : ""}.`, "");

  // Résumé
  const cov = compter(r.couverture);
  const slugsControles = r.variantes.map((v) => v.slug);
  const slugsFiche = r.couverture.map((c) => c.variante);
  const toutesLignes = r.variantes.flatMap((v) => v.lignes);
  const st = compter(toutesLignes);
  o.push("## Résumé", "");
  o.push(tableau(["Partie", "Résultat"], [
    ["Noms", `${r.noms.lignes.filter((l) => l.statut !== "ok" && l.statut !== "sans-equivalent").length} écart(s) sur ${r.noms.lignes.length} contrôles, ${r.noms.lignes.filter((l) => l.statut === "sans-equivalent").length} sans équivalent, déclarées, ${r.noms.sansFigma.length} argument(s) du code sans équivalent dans Figma`],
    ["Couverture", `${cov.couverte || 0} couvertes, ${cov.absente || 0} sans équivalent dans le code, ${cov["non-couverte"] || 0} non couvertes`],
    ["Valeurs et tokens", STATUTS_VALEURS.map((s) => `${s} : ${st[s] || 0}`).join(", ")],
    ["Captures", meta.captures ? `${meta.captures} image(s) dans storybook/` : "non prises"],
  ]), "");

  // 1. Noms
  o.push("## Noms", "");
  const props = r.noms.lignes.filter((l) => l.type === "propriete");
  o.push("### Propriétés de Figma", "");
  o.push(tableau(["Figma", "Code", "Statut", "Détail"], props.map((l) => [code(l.figma), code(l.code), l.statut, l.detail])), "");
  const vals = r.noms.lignes.filter((l) => l.type === "valeur");
  const valsKo = vals.filter((l) => l.statut !== "ok");
  o.push("### Valeurs d'arguments posées par les règles", "");
  o.push(`${vals.length - valsKo.length} valeur(s) existent dans le code${valsKo.length ? ", et " + valsKo.length + " n'y existent pas :" : "."}`, "");
  if (valsKo.length) o.push(tableau(["Posée par", "Argument", "Statut", "Détail"], valsKo.map((l) => [code(l.figma), code(l.code), l.statut, l.detail])), "");
  o.push("### Arguments du code sans équivalent dans Figma", "");
  o.push(r.noms.sansFigma.length ? r.noms.sansFigma.map((n) => `- ${code(n)}`).join("\n") : "Aucun.", "");

  // 2. Couverture
  o.push("## Couverture", "");
  definirUnivers(slugsFiche, "toutes celles de la fiche");
  o.push(tableau(["Statut", "Variantes"], [["couverte", cov.couverte || 0], ["sans équivalent dans le code", cov.absente || 0], ["non couverte", cov["non-couverte"] || 0]]), "");
  const absentes = r.couverture.filter((c) => c.statut === "absente");
  if (absentes.length) {
    o.push("### Sans équivalent dans le code", "");
    const par = new Map();
    for (const c of absentes) par.set(c.raison, [...(par.get(c.raison) || []), c.variante]);
    o.push(tableau(["Raison", "Variantes"], [...par].map(([raison, vs]) => [raison, libelleVariantes(vs)])), "");
  }
  const non = r.couverture.filter((c) => c.statut === "non-couverte");
  if (non.length) {
    o.push("### Non couvertes", "");
    const par = new Map();
    for (const c of non) par.set(c.raison, [...(par.get(c.raison) || []), c.variante]);
    o.push(tableau(["Propriété en cause", "Variantes"], [...par].map(([raison, vs]) => [raison, libelleVariantes(vs)])), "");
  }

  // 3. Valeurs
  definirUnivers(slugsControles);
  o.push("## Valeurs et tokens", "");
  o.push("### Rendus utilisés", "");
  o.push(tableau(["Story", "Args", "Largeur", "État forcé", "Variantes"], r.contextes.map((c) => [code(c.story), code(JSON.stringify(c.args)), c.largeur, c.etat || "", c.variantes])), "");
  if (meta.libelle) o.push(`Le libellé de la story est remplacé avant les mesures et les captures : le texte de ${code(meta.libelle.selecteur)} devient « ${meta.libelle.texte} ».`, "");
  o.push(tableau(["Statut", "Lignes"], STATUTS_VALEURS.map((s) => [s, st[s] || 0])), "");
  const section = (titre, statut, intro, avecRaison = false) => {
    const l = toutesLignes.filter((x) => x.statut === statut);
    o.push(`### ${titre}`, "");
    if (!l.length) o.push("Aucun.", "");
    else o.push(intro, "", tableauEcarts(l, 300, avecRaison), "");
  };
  section("Écarts de valeur", "valeur", "La valeur rendue par le code diffère de celle de Figma.");
  section("Écarts de token", "token", "La valeur est la bonne, mais le code passe par une autre variable que celle de Figma.");
  section("Valeurs écrites en dur", "valeur-en-dur", "La valeur est la bonne, mais le code ne passe par aucune variable.");
  section("Écarts connus", "connu", "Écarts déjà signalés dans le fichier d'écarts connus.", true);
  const nc = toutesLignes.filter((x) => x.statut === "non-controle");
  o.push("### Non contrôlés", "");
  if (!nc.length) o.push("Aucun.", "");
  else {
    const par = compter(nc.map((x) => ({ raison: x.note || "Sans raison" })), "raison");
    o.push(tableau(["Raison", "Lignes"], Object.entries(par).sort((a, b) => b[1] - a[1])), "");
  }

  // 4. Captures
  o.push("## Captures", "");
  o.push(meta.captures ? `${meta.captures} capture(s) de l'élément racine, à l'échelle 2, dans \`${meta.dossierCaptures}\`. Le nom du fichier est le nom de la variante.` : "Captures non prises (--sans-captures).", "");
  return `${o.join("\n")}\n`;
}
