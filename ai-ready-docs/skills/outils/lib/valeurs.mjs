// Valeurs attendues (déduites du JSON de la fiche et des tokens) et comparaison avec ce que le code rend.
import { arrondi, couleursProches, dimensionsProches, formaterCouleur, lireCouleur, lirePx } from "./css.mjs";
import { resoudreTextStyle, resoudreToken } from "./tokens.mjs";

const COTES = ["top", "right", "bottom", "left"];
const COINS = { topLeft: "top-left", topRight: "top-right", bottomRight: "bottom-right", bottomLeft: "bottom-left" };
export const CLES_LAYOUT = { minHeight: "min-height", maxHeight: "max-height", height: "height", minWidth: "min-width", maxWidth: "max-width", width: "width" };
export const PROPS_HERITEES = ["color", "fill", "font-size", "line-height", "font-weight", "font-family", "text-align"];
export const PROPS_CSS = [
  "background-color", "color", "fill", "opacity", "font-size", "line-height", "font-weight", "font-family", "text-align",
  ...COINS_CSS(), ...COTES.map((c) => `padding-${c}`), "row-gap", "column-gap",
  ...COTES.flatMap((c) => [`border-${c}-width`, `border-${c}-style`, `border-${c}-color`]),
  "outline-width", "outline-style", "outline-color", "box-shadow",
  ...Object.values(CLES_LAYOUT),
];
function COINS_CSS() {
  return Object.values(COINS).map((c) => `border-${c}-radius`);
}

const estValeur = (v) => v && typeof v === "object" && ("token" in v || "raw" in v);

// Une ligne attendue : ce que Figma décrit pour une propriété d'un calque.
function ligne(calque, propriete, sous, propCss, valeur, tokens, extra = {}) {
  const base = { calque, propriete, sous, propCss, ...extra };
  if (valeur && typeof valeur === "object" && "token" in valeur) {
    const r = resoudreToken(tokens, valeur.token, valeur.opacity);
    if (!r) return { ...base, token: valeur.token, attendu: null, nonControle: `Token « ${valeur.token} » introuvable dans les tokens.` };
    return { ...base, token: valeur.token, attendu: r, nomsCss: r.nomsCss };
  }
  // Une valeur brute en pixels se compare au CSS, sauf pour une taille de calque (largeur, hauteur) : celle d'un cadre de démonstration n'est pas une règle du code.
  if (valeur && typeof valeur === "object" && typeof valeur.raw === "number" && extra.genre === "dimension" && !extra.taille) return { ...base, token: "", attendu: { kind: "px", px: valeur.raw } };
  if (valeur && typeof valeur === "object" && "raw" in valeur) return { ...base, token: "", attendu: null, nonControle: "Valeur brute dans Figma." };
  return { ...base, token: "", attendu: null, nonControle: "Valeur non reliée." };
}

// Toutes les lignes à contrôler pour un calque, d'après son style résolu.
export function lignesAttendues(calque, style, tokens, { directionGap } = {}) {
  const lignes = [];
  const vecteur = calque.endsWith("/vector");
  for (const [cle, v] of Object.entries(style || {})) {
    switch (cle) {
      case "background":
        lignes.push(ligne(calque, cle, "", vecteur ? "fill" : "background-color", v, tokens, { genre: "couleur" }));
        break;
      case "textColor":
        lignes.push(ligne(calque, cle, "", "color", v, tokens, { genre: "couleur" }));
        break;
      case "radius":
        if (estValeur(v)) for (const coin of Object.values(COINS)) lignes.push(ligne(calque, cle, `border-${coin}-radius`, `border-${coin}-radius`, v, tokens, { genre: "dimension", pilule: true }));
        else if (v && typeof v === "object") for (const [k, coin] of Object.entries(COINS)) lignes.push(ligne(calque, cle, `border-${coin}-radius`, `border-${coin}-radius`, v[k], tokens, { genre: "dimension", pilule: true }));
        else lignes.push({ calque, propriete: cle, sous: "", propCss: "", token: "", attendu: null, nonControle: "Valeur brute dans Figma." });
        break;
      case "padding":
        if (v && typeof v === "object") for (const c of COTES) if (v[c] !== undefined) lignes.push(ligne(calque, cle, `padding-${c}`, `padding-${c}`, v[c], tokens, { genre: "dimension" }));
        break;
      case "gap":
        lignes.push(ligne(calque, cle, directionGap === "column" ? "row-gap" : "column-gap", directionGap === "column" ? "row-gap" : "column-gap", v, tokens, { genre: "dimension" }));
        break;
      case "stroke":
        lignes.push(ligne(calque, cle, "", "", v, tokens, { genre: "couleur", bordure: "couleur" }));
        break;
      case "strokeWeight":
        lignes.push(ligne(calque, cle, "", "", v, tokens, { genre: "dimension", bordure: "largeur" }));
        break;
      case "strokeWeights":
        if (v && typeof v === "object") for (const c of COTES) if (v[c] !== undefined) lignes.push(ligne(calque, cle, `border-${c}-width`, "", v[c], tokens, { genre: "dimension", bordure: "largeur", cote: c }));
        break;
      case "textStyle": {
        // Le contexte de typographie est choisi par l'appelant : `tokens` est déjà celui de la variante.
        const r = typeof v === "string" ? resoudreTextStyle(tokens, v) : null;
        for (const [k, css, genre] of [["fontSize", "font-size", "dimension"], ["lineHeight", "line-height", "dimension"], ["fontWeight", "font-weight", "nombre"], ["fontFamily", "font-family", "texte"]]) {
          if (!r?.[k]) lignes.push({ calque, propriete: cle, sous: css, propCss: css, token: String(v), attendu: null, nonControle: `Style de texte « ${v} » introuvable dans les tokens.` });
          else lignes.push({ calque, propriete: cle, sous: css, propCss: css, token: String(v), attendu: r[k], nomsCss: r[k].nomsCss, genre });
        }
        break;
      }
      case "opacity":
        if (typeof v === "number") lignes.push({ calque, propriete: cle, sous: "", propCss: "opacity", token: "", attendu: { kind: "nombre", n: v, tol: 0.01 }, genre: "nombre" });
        break;
      case "textAlign":
        if (typeof v === "string") lignes.push({ calque, propriete: cle, sous: "", propCss: "text-align", token: "", attendu: { kind: "texte", texte: v }, genre: "alignement" });
        break;
      case "effects":
        lignes.push({ calque, propriete: cle, sous: "", propCss: "", token: "", attendu: null, nonControle: "Effets (ombres) : non contrôlés." });
        break;
      case "layout":
        for (const [k, css] of Object.entries(CLES_LAYOUT)) if (v?.[k] !== undefined) lignes.push(ligne(calque, `layout.${k}`, css, css, v[k], tokens, { genre: "dimension", taille: true }));
        for (const k of ["sizingH", "sizingV"]) if (v?.[k] === "fill" || v?.[k] === "hug") lignes.push({ calque, propriete: `layout.${k}`, sous: "", propCss: "", token: "", attendu: null, nonControle: `Taille « ${v[k]} » : non contrôlée.` });
        break;
      default:
    }
  }
  return lignes;
}

function premiereFamille(texte) {
  return String(texte ?? "").split(",")[0].trim().replace(/^["']|["']$/g, "");
}

export function texteAttendu(a) {
  if (!a) return "";
  if (a.kind === "couleur") return formaterCouleur(a.rgba);
  if (a.kind === "px") return `${arrondi(a.px)} px`;
  if (a.kind === "nombre") return String(a.n);
  return a.texte ?? "";
}

// Source d'une bordure dans le code : border, sinon outline, sinon box-shadow.
export function sourceBordure(calcule, cotes = COTES) {
  for (const c of cotes) {
    const l = lirePx(calcule[`border-${c}-width`]);
    if (l > 0 && calcule[`border-${c}-style`] !== "none" && calcule[`border-${c}-style`] !== "hidden") return { type: "bordure", cote: c, largeur: l, couleur: calcule[`border-${c}-color`], propLargeur: `border-${c}-width`, propCouleur: `border-${c}-color` };
  }
  const ol = lirePx(calcule["outline-width"]);
  if (ol > 0 && calcule["outline-style"] !== "none") return { type: "outline", largeur: ol, couleur: calcule["outline-color"], propLargeur: "outline-width", propCouleur: "outline-color" };
  const ombre = lireOmbre(calcule["box-shadow"]);
  if (ombre && ombre.etalement > 0) return { type: "box-shadow", largeur: ombre.etalement, couleur: ombre.couleur, propLargeur: "box-shadow", propCouleur: "box-shadow" };
  return null;
}

// Première ombre non interne : { couleur, etalement } (valeur calculée par Chrome : « rgb(…) 0px 0px 0px 2px »).
export function lireOmbre(texte) {
  if (!texte || texte === "none") return null;
  const premiere = texte.split(/,(?![^(]*\))/)[0].trim();
  if (/\binset\b/.test(premiere)) return null;
  const parties = premiere.match(/(?:[^\s(]+\([^)]*\)|\S+)/g) || [];
  const couleur = parties.find((p) => lireCouleur(p));
  const longueurs = parties.filter((p) => lirePx(p) !== null).map(lirePx);
  return { couleur, etalement: longueurs[3] ?? 0 };
}

// Compare une ligne attendue à la mesure d'un calque. `ctx` : { tailleElement }.
// Retourne { statut, variableCode, chaine, valeurCalculee, valeurAttendue, note }.
export function comparerLigne(ligneAttendue, mesure) {
  const L = ligneAttendue;
  const sortie = { valeurAttendue: texteAttendu(L.attendu), variableCode: "", chaine: [], valeurCalculee: "", note: "" };
  if (L.nonControle) return { ...sortie, statut: "non-controle", note: L.nonControle };
  if (!mesure) return { ...sortie, statut: "non-controle", note: "Calque sans équivalent dans le code." };
  if (!mesure.existe) return { ...sortie, statut: "non-controle", note: mesure.masque ? "Calque masqué par défaut dans Figma, absent du rendu." : `Sélecteur sans résultat dans le rendu : ${mesure.selecteur}.` };

  let propCalc = L.propCss;
  let propDecl = L.propCss;
  let calcule;
  let declaration;
  const c = mesure.calcule;

  if (L.bordure) {
    const src = sourceBordure(c, L.cote ? [L.cote] : COTES);
    if (!src) return { ...sortie, statut: "valeur", valeurCalculee: "aucune bordure", note: "Le code ne trace ni bordure, ni contour, ni ombre pleine." };
    const largeur = L.bordure === "largeur";
    calcule = largeur ? `${src.largeur}px` : src.couleur;
    propDecl = largeur ? src.propLargeur : src.propCouleur;
    declaration = mesure.decl[propDecl];
    if (src.type === "box-shadow" && declaration) declaration = largeur ? declaration.etalement : declaration.couleur;
    sortie.note = src.type === "bordure" ? "" : src.type === "outline" ? "Tracé par outline." : "Tracé par box-shadow.";
  } else {
    if (propCalc === "fill" && !lireCouleur(c.fill)) propCalc = "color";
    calcule = c[propCalc];
    declaration = mesure.decl[propDecl];
    if (propDecl === "fill") {
      const piece = declaration?.piece;
      if (!declaration || /^currentcolor$/i.test(piece || "")) declaration = mesure.decl.color;
    }
  }
  sortie.valeurCalculee = String(calcule ?? "");
  const a = L.attendu;
  let ok = false;
  if (calcule === undefined || calcule === null) return { ...sortie, statut: "non-controle", note: "Valeur non mesurée." };
  if (a.kind === "couleur") {
    const v = lireCouleur(calcule);
    ok = !!v && couleursProches(v, a.rgba);
    if (v) sortie.valeurCalculee = formaterCouleur(v);
  } else if (a.kind === "px") {
    const v = lirePx(calcule);
    if (v === null) ok = false;
    else if (L.pilule && a.px >= 1000) {
      const demi = Math.min(mesure.largeur || 0, mesure.hauteur || 0) / 2;
      ok = v >= demi - 0.5;
      if (ok) sortie.note = "Forme pilule : le rayon du code arrondit complètement l'élément.";
    } else ok = dimensionsProches(v, a.px);
    if (v !== null) sortie.valeurCalculee = `${arrondi(v)} px`;
  } else if (a.kind === "nombre") {
    const v = Number.parseFloat(calcule);
    ok = Number.isFinite(v) && Math.abs(v - a.n) <= (a.tol ?? 0.5);
  } else if (a.kind === "texte") {
    const v = L.genre === "alignement" ? (calcule === "start" ? "left" : calcule === "end" ? "right" : calcule) : premiereFamille(calcule);
    const e = L.genre === "alignement" ? a.texte : premiereFamille(a.texte);
    ok = v.toLowerCase() === e.toLowerCase();
    sortie.valeurCalculee = v;
  }

  const variables = declaration?.variables || [];
  sortie.variableCode = variables.length ? variables[variables.length - 1] : "";
  sortie.chaine = variables;
  if (!ok) return { ...sortie, statut: "valeur" };
  if (!L.nomsCss) return { ...sortie, statut: "ok" };
  if (!variables.length) return { ...sortie, statut: "valeur-en-dur", note: [sortie.note, declaration ? "" : "Déclaration non trouvée."].filter(Boolean).join(" ") };
  if (declaration.composite) return { ...sortie, statut: "token", note: "La variable entre dans un calcul." };
  return { ...sortie, statut: L.nomsCss.includes(sortie.variableCode) ? "ok" : "token" };
}

// Un écart sur min-height ou min-width : ajoute la hauteur ou la largeur réellement rendue, « 0 px (hauteur rendue 56 px) ».
// Le statut de la ligne ne change pas.
export function ajouterTailleRendue(cmp, propCss, mesure) {
  const rendue = { "min-height": ["hauteur", mesure?.hauteur], "min-width": ["largeur", mesure?.largeur] }[propCss];
  if (!rendue || !Number.isFinite(rendue[1]) || ["ok", "non-controle"].includes(cmp.statut)) return cmp.valeurCalculee;
  return `${cmp.valeurCalculee} (${rendue[0]} rendue ${arrondi(rendue[1])} px)`;
}
