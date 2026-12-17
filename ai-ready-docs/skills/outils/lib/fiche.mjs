// Lecture du JSON d'une fiche et résolution des styles d'une variante (défaut + surcharges).
import fs from "node:fs";
import path from "node:path";

export function chargerFiche(dossier) {
  const abs = path.resolve(dossier);
  if (!fs.existsSync(abs)) throw new Error(`Le dossier de fiche n'existe pas : ${abs}`);
  if (fs.statSync(abs).isFile()) return JSON.parse(fs.readFileSync(abs, "utf8"));
  const nom = path.basename(abs).toLowerCase();
  let fichier = path.join(abs, `${nom}.json`);
  if (!fs.existsSync(fichier)) {
    const candidats = fs.readdirSync(abs).filter((f) => f.endsWith(".json") && !f.startsWith("_"));
    if (candidats.length !== 1) throw new Error(`Pas de ${nom}.json dans ${abs} (JSON trouvés : ${candidats.join(", ") || "aucun"}).`);
    fichier = path.join(abs, candidats[0]);
  }
  return JSON.parse(fs.readFileSync(fichier, "utf8"));
}

const estObjet = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
// Une valeur de style (token ou brute) se remplace en entier, elle ne se fusionne pas.
const estValeur = (x) => estObjet(x) && ("token" in x || "raw" in x);

// Fusion de style : `null` retire une valeur, les objets se fusionnent, le reste se remplace.
export function fusionner(base, sur) {
  if (sur === null) return null;
  if (!estObjet(base) || !estObjet(sur) || estValeur(sur)) return structuredClone(sur);
  const res = structuredClone(base);
  for (const [cle, val] of Object.entries(sur)) {
    if (val === null) delete res[cle];
    else res[cle] = cle in res ? fusionner(res[cle], val) : structuredClone(val);
  }
  return res;
}

const enListe = (v) => (Array.isArray(v) ? v.map(String) : [String(v)]);

// Correspondance exacte (valeur simple ou liste) : règles de correspondance, arbres.
export function correspondExact(quand, valeurs) {
  return Object.entries(quand || {}).every(([cle, attendu]) => cle in valeurs && enListe(attendu).includes(String(valeurs[cle])));
}

// Correspondance d'une surcharge de style : comme ci-dessus, mais un breakpoint vaut à partir de sa largeur.
export function correspondStyle(quand, valeurs) {
  return Object.entries(quand || {}).every(([cle, attendu]) => {
    if (!(cle in valeurs)) return false;
    if (cle === "breakpoint") {
      const v = Number(valeurs[cle]);
      return enListe(attendu).some((a) => v >= Number(a));
    }
    return enListe(attendu).includes(String(valeurs[cle]));
  });
}

// Styles d'une variante : { calques: { nom: { propriété: valeur } }, modes: { Typography: "prospect-mobile" } }.
export function resoudreStyles(fiche, valeurs) {
  const { default: defaut, overrides = [] } = fiche.styles;
  const { when: _quand, ...base } = defaut;
  let res = structuredClone(base);
  for (const o of overrides) {
    if (correspondStyle(o.when, valeurs)) res = fusionner(res, o.styles);
  }
  const { modes = {}, ...calques } = res;
  return { calques, modes };
}

// Noms des calques présents dans une variante, d'après `structure.trees`, avec leur état masqué par défaut.
// Retourne null si la fiche n'a pas d'arbre.
export function calquesPresents(fiche, valeurs) {
  const arbres = fiche.structure?.trees || [];
  if (!arbres.length) return null;
  const valeursConfig = (c) => c.values || c;
  let choisi = arbres.find((t) => (t.configs || []).some((c) => correspondExact(valeursConfig(c), valeurs) && Object.keys(valeursConfig(c)).length >= Object.keys(valeurs).length));
  if (!choisi) choisi = arbres.find((t) => (t.configs || []).some((c) => correspondExact(valeursConfig(c), valeurs)));
  if (!choisi) {
    const sans = arbres.filter((t) => !(t.configs || []).length && correspondExact(t.when, valeurs));
    sans.sort((a, b) => Object.keys(b.when || {}).length - Object.keys(a.when || {}).length);
    choisi = sans[0];
  }
  if (!choisi) return null;
  const res = new Map();
  const parcourir = (noeuds) => {
    for (const n of noeuds || []) {
      res.set(n.name, { masque: n.hidden === true });
      parcourir(n.children);
    }
  };
  parcourir(choisi.tree);
  return res;
}

// "hierarchy=primary,state=default|hover" -> { hierarchy: ["primary"], state: ["default", "hover"] }
export function lireFiltre(texte) {
  const filtre = {};
  for (const morceau of String(texte || "").split(",").map((s) => s.trim()).filter(Boolean)) {
    const i = morceau.indexOf("=");
    if (i < 1) throw new Error(`Filtre invalide : « ${morceau} ». Format attendu : cle=valeur,cle2=valeur2.`);
    filtre[morceau.slice(0, i).trim()] = morceau.slice(i + 1).split("|").map((s) => s.trim());
  }
  return filtre;
}

export function passeLeFiltre(valeurs, filtre) {
  return Object.entries(filtre).every(([c, vs]) => c in valeurs && vs.includes(String(valeurs[c])));
}

// Nom de calque de style -> nom de calque de l'arbre ("left-icon/vector" -> "left-icon", "content-1" -> "content").
export function nomCalqueArbre(cleStyle, presents) {
  const base = cleStyle.split("/")[0];
  if (!presents) return base;
  if (presents.has(base)) return base;
  const sansSuffixe = base.replace(/-\d+$/, "");
  return presents.has(sansSuffixe) ? sansSuffixe : base;
}
