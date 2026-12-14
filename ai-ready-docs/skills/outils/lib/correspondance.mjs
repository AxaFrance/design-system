// Fichier de correspondance entre les noms de Figma et ceux du code : validation et application des règles.
import fs from "node:fs";
import { correspondExact } from "./fiche.mjs";

export const LARGEUR_DEFAUT = 1280;
const ETATS = ["hover", "focus", "focus-visible", "focus-within", "active"];

const estObjet = (x) => x !== null && typeof x === "object" && !Array.isArray(x);

export function chargerCorrespondance(fichier) {
  if (!fs.existsSync(fichier)) throw new Error(`Fichier de correspondance introuvable : ${fichier}`);
  let c;
  try {
    c = JSON.parse(fs.readFileSync(fichier, "utf8"));
  } catch (e) {
    throw new Error(`Le fichier de correspondance n'est pas du JSON valide (${fichier}) : ${e.message}`);
  }
  const erreurs = validerCorrespondance(c);
  if (erreurs.length) throw new Error(`Le fichier de correspondance est invalide (${fichier}) :\n- ${erreurs.join("\n- ")}`);
  return c;
}

// Retourne la liste des problèmes, vide si le fichier est valide.
export function validerCorrespondance(c) {
  const e = [];
  if (!estObjet(c)) return ["Le fichier doit contenir un objet JSON."];
  if (typeof c.story !== "string" || !c.story) e.push("`story` est obligatoire : l'identifiant de la story, comme « components-button--playground ».");
  if (c.args !== undefined && !estObjet(c.args)) e.push("`args` doit être un objet.");
  if (c.largeur !== undefined && !(Number.isFinite(c.largeur) && c.largeur > 0)) e.push("`largeur` doit être un nombre de pixels.");
  if (c.props !== undefined && (!estObjet(c.props) || Object.values(c.props).some((v) => typeof v !== "string"))) e.push("`props` doit associer chaque propriété Figma au nom d'un argument du code (texte).");
  if (c.sansEquivalent !== undefined && (!estObjet(c.sansEquivalent) || Object.values(c.sansEquivalent).some((v) => typeof v !== "string"))) e.push("`sansEquivalent` doit associer chaque propriété Figma à une phrase qui explique pourquoi le code n'a pas d'équivalent.");
  if (c.argsIgnores !== undefined && (!Array.isArray(c.argsIgnores) || c.argsIgnores.some((v) => typeof v !== "string"))) e.push("`argsIgnores` doit être une liste de noms d'arguments.");
  if (c.libelle !== undefined && (!estObjet(c.libelle) || typeof c.libelle.selecteur !== "string" || !c.libelle.selecteur || typeof c.libelle.texte !== "string")) e.push("`libelle` doit être un objet { selecteur, texte } : le sélecteur CSS de l'élément dont le texte est remplacé (relatif à la racine de la story) et le texte à poser.");
  if (c.cibleEtat !== undefined && (typeof c.cibleEtat !== "string" || !c.cibleEtat)) e.push("`cibleEtat` doit être un sélecteur CSS (texte), relatif à la racine de la story : l'élément qui reçoit l'état forcé (hover, focus-visible, active) quand ce n'est pas la racine.");
  if (c.regles !== undefined && !Array.isArray(c.regles)) e.push("`regles` doit être une liste.");
  (Array.isArray(c.regles) ? c.regles : []).forEach((r, i) => {
    const o = `regles[${i}]`;
    if (!estObjet(r)) return e.push(`${o} doit être un objet.`);
    if (!estObjet(r.quand) || !Object.keys(r.quand).length) e.push(`${o}.quand est obligatoire : un objet avec au moins une propriété Figma.`);
    else for (const [k, v] of Object.entries(r.quand)) if (!(typeof v === "string" || (Array.isArray(v) && v.length && v.every((x) => typeof x === "string")))) e.push(`${o}.quand.${k} doit être un texte ou une liste de textes (les valeurs Figma s'écrivent entre guillemets, « "true" » et non « true »).`);
    if (!["args", "etat", "largeur", "absent", "story"].some((k) => k in r)) e.push(`${o} ne fait rien : ajoute au moins un de args, etat, largeur, absent.`);
    if (r.args !== undefined && !estObjet(r.args)) e.push(`${o}.args doit être un objet.`);
    if (r.etat !== undefined && !ETATS.includes(r.etat)) e.push(`${o}.etat vaut ${ETATS.join(", ")}.`);
    if (r.largeur !== undefined && !(Number.isFinite(r.largeur) && r.largeur > 0)) e.push(`${o}.largeur doit être un nombre de pixels.`);
    if (r.absent !== undefined && typeof r.absent !== "string") e.push(`${o}.absent doit être une phrase qui dit pourquoi le code n'a pas cette variante.`);
  });
  if (!estObjet(c.calques)) e.push("`calques` est obligatoire : un objet { calque Figma: sélecteur CSS }, avec au moins `root`.");
  else {
    if (typeof c.calques.root !== "string" || !c.calques.root) e.push("`calques.root` est obligatoire : le sélecteur CSS de l'élément racine, relatif à #storybook-root.");
    for (const [k, v] of Object.entries(c.calques)) if (v !== null && typeof v !== "string") e.push(`calques.${k} doit être un sélecteur CSS (texte) ou null.`);
  }
  return e;
}

export const reglesApplicables = (c, valeurs) => (c.regles || []).filter((r) => correspondExact(r.quand, valeurs));

// Ce que le code doit rendre pour une variante : story, args, largeur, état forcé, ou absence.
export function contexteVariante(c, valeurs) {
  const regles = reglesApplicables(c, valeurs);
  const ctx = { story: c.story, args: { ...(c.args || {}) }, largeur: c.largeur ?? LARGEUR_DEFAUT, etat: null, absent: null, regles };
  for (const r of regles) {
    if (r.story) ctx.story = r.story;
    if (r.args) Object.assign(ctx.args, r.args);
    if (r.etat) ctx.etat = r.etat;
    if (r.largeur) ctx.largeur = r.largeur;
    if (r.absent) ctx.absent = r.absent;
  }
  return ctx;
}

export function cleContexte(ctx) {
  const tri = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
  return JSON.stringify([ctx.story, tri(ctx.args), ctx.largeur, ctx.etat]);
}

// Statut de couverture d'une variante.
export function couvertureVariante(fiche, c, valeurs) {
  const ctx = contexteVariante(c, valeurs);
  if (ctx.absent) return { statut: "absente", raison: ctx.absent, proprietes: [] };
  const citees = new Set(ctx.regles.flatMap((r) => Object.keys(r.quand)));
  const defauts = fiche.api?.props || {};
  const sans = c.sansEquivalent || {};
  const manquantes = [];
  for (const [cle, valeur] of Object.entries(valeurs)) {
    if (citees.has(cle) || cle in sans) continue;
    // Une clé absente de api.props (comme breakpoint) prend sa valeur par défaut dans styles.default.when.
    const def = cle in defauts ? defauts[cle]?.default : fiche.styles?.default?.when?.[cle];
    if (def !== undefined && String(def) === String(valeur)) continue;
    manquantes.push(`${cle}=${valeur}`);
  }
  if (manquantes.length) return { statut: "non-couverte", raison: `Aucune règle ne cite ${manquantes.join(", ")}.`, proprietes: manquantes };
  return { statut: "couverte", raison: "", proprietes: [] };
}

// Contrôle des noms. argTypesParStory : { storyId: { nomArg: { options?, ... } } }.
// Attributs HTML que les composants de Canopée transmettent à leur élément, sans les déclarer dans Storybook.
const ATTRIBUTS_HTML = new Set(["disabled", "type", "id", "name", "value", "checked", "required", "readOnly", "placeholder", "href", "target", "title", "role", "tabIndex"]);
const estAttributHtml = (nom) => ATTRIBUTS_HTML.has(nom) || /^(aria-|data-)/.test(nom);

export function verifierNoms(fiche, c, argTypesParStory) {
  const argTypes = argTypesParStory[c.story] || {};
  const connu = (nom) => nom in argTypes || estAttributHtml(nom);
  const props = c.props || {};
  const sans = c.sansEquivalent || {};
  const lignes = [];
  const nomsFigma = [...Object.keys(fiche.api?.props || {}), ...Object.keys(fiche.structure?.slots || {})];
  for (const nom of nomsFigma) {
    if (nom in props) {
      const cible = props[nom];
      lignes.push(connu(cible)
        ? { type: "propriete", figma: nom, code: cible, statut: "ok", detail: cible in argTypes ? "" : "Attribut HTML transmis par le composant." }
        : { type: "propriete", figma: nom, code: cible, statut: "absent-du-code", detail: `L'argument « ${cible} » n'existe pas dans la story ${c.story}.` });
    } else if (nom in sans) lignes.push({ type: "propriete", figma: nom, code: "", statut: "sans-equivalent", detail: sans[nom] });
    else lignes.push({ type: "propriete", figma: nom, code: "", statut: "non-traite", detail: "Ni dans `props`, ni dans `sansEquivalent`." });
  }
  // Valeurs d'arguments posées par les règles (et par `args`).
  const posees = [["args", c.args || {}], ...(c.regles || []).map((r, i) => [`regles[${i}]`, r.args || {}])];
  const vus = new Set();
  for (const [origine, args] of posees) {
    for (const [nom, valeur] of Object.entries(args)) {
      const at = argTypes[nom];
      const id = `${nom}=${JSON.stringify(valeur)}`;
      if (vus.has(id)) continue;
      vus.add(id);
      if (!at && estAttributHtml(nom)) lignes.push({ type: "valeur", figma: origine, code: `${nom}=${JSON.stringify(valeur)}`, statut: "ok", detail: "Attribut HTML transmis par le composant." });
      else if (!at) lignes.push({ type: "valeur", figma: origine, code: `${nom}=${JSON.stringify(valeur)}`, statut: "absent-du-code", detail: `L'argument « ${nom} » n'existe pas dans la story ${c.story}.` });
      else if (Array.isArray(at.options) && at.options.length && !at.options.some((o) => JSON.stringify(o) === JSON.stringify(valeur))) lignes.push({ type: "valeur", figma: origine, code: `${nom}=${JSON.stringify(valeur)}`, statut: "absent-du-code", detail: `Valeurs possibles : ${at.options.map((o) => JSON.stringify(o)).join(", ")}.` });
      else lignes.push({ type: "valeur", figma: origine, code: `${nom}=${JSON.stringify(valeur)}`, statut: "ok", detail: "" });
    }
  }
  // Arguments du code cités nulle part.
  const cites = new Set([...Object.values(props), ...(c.argsIgnores || []), ...posees.flatMap(([, a]) => Object.keys(a))]);
  const sansFigma = Object.keys(argTypes).filter((n) => !cites.has(n));
  return { lignes, sansFigma };
}

// Encodage des args pour l'URL Storybook (« cle:valeur;cle2:!true »). Sert de repli au canal.
export function encoderArgs(args) {
  const morceaux = [];
  const ignores = [];
  const ecrire = (cle, v) => {
    if (v === true) morceaux.push(`${cle}:!true`);
    else if (v === false) morceaux.push(`${cle}:!false`);
    else if (v === null) morceaux.push(`${cle}:!null`);
    else if (v === undefined) morceaux.push(`${cle}:!undefined`);
    else if (typeof v === "number") morceaux.push(`${cle}:${v}`);
    else if (typeof v === "string") {
      if (/^[a-zA-Z0-9 _-]*$/.test(v)) morceaux.push(`${cle}:${v.replaceAll(" ", "+")}`);
      else ignores.push(cle);
    } else if (Array.isArray(v)) v.forEach((x, i) => ecrire(`${cle}[${i}]`, x));
    else if (estObjet(v)) for (const [k, x] of Object.entries(v)) ecrire(`${cle}.${k}`, x);
    else ignores.push(cle);
  };
  for (const [cle, v] of Object.entries(args)) ecrire(cle, v);
  return { chaine: morceaux.join(";"), ignores };
}
