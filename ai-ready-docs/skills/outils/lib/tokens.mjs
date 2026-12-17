// Design tokens : lecture du resolver DTCG, résolution des alias, contexte de typographie, noms CSS.
import fs from "node:fs";

export const TOKENS_DEFAUT = "https://raw.githubusercontent.com/AxaFrance/design-system/main/packages/canopee-css/design-tokens-canopee.resolver.json";

export async function chargerResolver(source = TOKENS_DEFAUT) {
  if (/^https?:\/\//.test(source)) {
    const rep = await fetch(source);
    if (!rep.ok) throw new Error(`Impossible de lire les tokens (${source}) : HTTP ${rep.status}.`);
    return rep.json();
  }
  if (!fs.existsSync(source)) throw new Error(`Fichier de tokens introuvable : ${source}`);
  return JSON.parse(fs.readFileSync(source, "utf8"));
}

// Aplatit un arbre DTCG en Map « chemin.pointé » -> { type, valeur }.
function aplatir(arbre, prefixe, sortie) {
  for (const [cle, val] of Object.entries(arbre || {})) {
    if (cle.startsWith("$")) continue;
    const chemin = prefixe ? `${prefixe}.${cle}` : cle;
    if (val && typeof val === "object" && "$value" in val) sortie.set(chemin, { type: val.$type, valeur: val.$value });
    else if (val && typeof val === "object") aplatir(val, chemin, sortie);
  }
  return sortie;
}

// Tous les tokens du resolver, avec le contexte de typographie demandé (par défaut celui du resolver).
export function construireTokens(resolver, contexte) {
  const base = new Map();
  for (const ensemble of Object.values(resolver.sets || {})) {
    for (const source of ensemble.sources || []) aplatir(source, "", base);
  }
  const mod = resolver.modifiers?.Typography;
  const ctx = contexte || mod?.default;
  const tokens = new Map(base);
  for (const arbre of mod?.contexts?.[ctx] || []) aplatir(arbre, "", tokens);
  return { tokens, contexte: ctx };
}

export const cheminDepuisFigma = (nom) => nom.replaceAll("/", ".");
export const nomCssDepuisChemin = (chemin) => `--${chemin.replaceAll(".", "-")}`;
export const nomCssFigma = (nom) => `--${nom.replaceAll("/", "-")}`;

function nombre(v) {
  return typeof v === "number" ? v : Number.parseFloat(v);
}

export function dimensionEnPx(v) {
  if (typeof v === "number") return v;
  if (v && typeof v === "object" && "value" in v) {
    const n = nombre(v.value);
    return v.unit === "rem" ? n * 16 : n;
  }
  if (typeof v === "string") return v.endsWith("rem") ? nombre(v) * 16 : nombre(v);
  return NaN;
}

function couleurDepuisValeur(v) {
  if (typeof v === "string") return couleurDepuisHex(v, 1);
  if (v.hex) return couleurDepuisHex(v.hex, v.alpha ?? 1);
  if (v.components) {
    const [r, g, b] = v.components.map((c) => c * 255);
    return { r, g, b, a: v.alpha ?? 1 };
  }
  return null;
}

export function couleurDepuisHex(hex, alpha = 1) {
  let h = hex.replace("#", "");
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
  const r = Number.parseInt(h.slice(0, 2), 16);
  const g = Number.parseInt(h.slice(2, 4), 16);
  const b = Number.parseInt(h.slice(4, 6), 16);
  const a = h.length === 8 ? Number.parseInt(h.slice(6, 8), 16) / 255 : alpha;
  return { r, g, b, a };
}

// Suit les alias « {a.b.c} » : retourne la valeur finale et la liste des chemins parcourus.
export function suivreAlias(tokens, chemin, chaine = []) {
  const entree = tokens.get(chemin);
  if (!entree) return null;
  chaine.push(chemin);
  const v = entree.valeur;
  if (typeof v === "string" && /^\{[^}]+\}$/.test(v)) {
    if (chaine.length > 20) return null;
    return suivreAlias(tokens, v.slice(1, -1), chaine);
  }
  return { type: entree.type, valeur: v, chaine };
}

// Résout un token Figma (« color/blue/700 ») en valeur comparable.
// Retourne { kind: "couleur"|"px"|"nombre"|"texte", ..., chaine: [chemins], nomsCss: [noms CSS acceptés] } ou null.
export function resoudreToken(tokens, nomFigma, opacite) {
  const r = suivreAlias(tokens, cheminDepuisFigma(nomFigma));
  if (!r) return null;
  const nomsCss = [nomCssFigma(nomFigma), ...r.chaine.map(nomCssDepuisChemin)];
  const sortie = { chaine: r.chaine, nomsCss: [...new Set(nomsCss)] };
  if (r.type === "color") {
    const c = couleurDepuisValeur(r.valeur);
    if (!c) return null;
    return { ...sortie, kind: "couleur", rgba: { ...c, a: c.a * (opacite ?? 1) } };
  }
  if (r.type === "dimension") return { ...sortie, kind: "px", px: dimensionEnPx(r.valeur) };
  if (r.type === "number" || r.type === "fontWeight") return { ...sortie, kind: "nombre", n: nombre(r.valeur) };
  if (r.type === "fontFamily") return { ...sortie, kind: "texte", texte: String(r.valeur) };
  return null;
}

// Résout un style de texte Figma (« label/1/semibold ») en quatre valeurs attendues.
export function resoudreTextStyle(tokens, nomStyle) {
  const entree = tokens.get(`typography.${cheminDepuisFigma(nomStyle)}`);
  if (!entree || typeof entree.valeur !== "object") return null;
  const v = entree.valeur;
  const parAlias = (alias) => {
    if (typeof alias !== "string") return alias;
    return suivreAlias(tokens, alias.replace(/^\{|\}$/g, ""));
  };
  const sortie = {};
  const fs_ = parAlias(v.fontSize);
  if (fs_) sortie.fontSize = { kind: "px", px: dimensionEnPx(fs_.valeur), nomsCss: fs_.chaine.map(nomCssDepuisChemin) };
  const lh = parAlias(v.lineHeight);
  if (lh) sortie.lineHeight = { kind: "px", px: dimensionEnPx(lh.valeur), nomsCss: lh.chaine.map(nomCssDepuisChemin) };
  const fw = parAlias(v.fontWeight);
  if (fw) sortie.fontWeight = { kind: "nombre", n: nombre(fw.valeur), nomsCss: fw.chaine.map(nomCssDepuisChemin) };
  const ff = parAlias(v.fontFamily);
  if (ff) sortie.fontFamily = { kind: "texte", texte: String(ff.valeur), nomsCss: ff.chaine.map(nomCssDepuisChemin) };
  return sortie;
}

// Contexte de typographie d'une variante : le mode fixé par le style, sinon selon la largeur de la fenêtre.
export function contexteTypographie(modes, largeur) {
  if (modes?.Typography) return modes.Typography;
  return largeur < 1024 ? "prospect-mobile" : "prospect-desktop";
}
