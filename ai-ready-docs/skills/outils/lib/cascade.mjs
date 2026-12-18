// Cascade CSS lue via CDP (CSS.getMatchedStylesForNode) : déclaration gagnante d'une propriété,
// chaîne des var() jusqu'à la dernière variable.
import { decouper, estVarSeule, etendrePaire, etendreRaccourci, lireCouleur, lireVar, lirePx } from "./css.mjs";

// Transforme la réponse de CSS.getMatchedStylesForNode en couches ordonnées (priorité croissante).
export function construireCouches(matched) {
  const lire = (regles, inline) => {
    const couche = [];
    for (const r of regles || []) {
      const ua = r.rule.origin === "user-agent";
      const decls = (r.rule.style.cssProperties || [])
        .filter((p) => (p.text || ua) && p.value !== undefined && p.value !== "" && !p.disabled && p.parsedOk !== false)
        .map((p) => ({ nom: p.name, valeur: p.value, important: !!p.important }));
      couche.push({ selecteur: r.rule.selectorList?.text ?? "", decls });
    }
    if (inline?.cssProperties?.length) {
      const decls = inline.cssProperties.filter((p) => p.text && p.value).map((p) => ({ nom: p.name, valeur: p.value, important: !!p.important }));
      if (decls.length) couche.push({ selecteur: "style", decls });
    }
    return couche;
  };
  return {
    proprio: lire(matched.matchedCSSRules, matched.inlineStyle),
    heritees: (matched.inherited || []).map((h) => lire(h.matchedCSSRules, h.inlineStyle)),
  };
}

const COTES = ["top", "right", "bottom", "left"];
const COINS = ["top-left", "top-right", "bottom-right", "bottom-left"];
const ALIAS = {
  "padding-block-start": "padding-top",
  "padding-block-end": "padding-bottom",
  "padding-inline-start": "padding-left",
  "padding-inline-end": "padding-right",
  "border-block-start-width": "border-top-width",
  "border-block-end-width": "border-bottom-width",
};
const BOITES = {
  padding: COTES.map((c) => `padding-${c}`),
  "border-width": COTES.map((c) => `border-${c}-width`),
  "border-color": COTES.map((c) => `border-${c}-color`),
  "border-style": COTES.map((c) => `border-${c}-style`),
  "border-radius": COINS.map((c) => `border-${c}-radius`),
};
const PAIRES = {
  gap: ["row-gap", "column-gap"],
  "grid-gap": ["row-gap", "column-gap"],
  "padding-block": ["padding-top", "padding-bottom"],
  "padding-inline": ["padding-left", "padding-right"],
};
const WORDS_STYLE = new Set(["none", "solid", "dashed", "dotted", "double", "groove", "ridge", "inset", "outset", "hidden", "auto"]);

// Classe les morceaux d'un raccourci border / outline en { width, style, color }.
export function classerBordure(morceaux, finale = (m) => m) {
  const res = {};
  for (const m of morceaux) {
    const lit = finale(m) ?? m;
    if (WORDS_STYLE.has(m.toLowerCase())) res.style = m;
    else if (lirePx(lit) !== null || /^(thin|medium|thick)$/i.test(lit) || /^calc\(/.test(lit)) res.width ??= m;
    else if (lireCouleur(lit) || /^(currentcolor|transparent)$/i.test(lit) || /^(rgb|hsl|color|oklch|color-mix)/i.test(lit)) res.color ??= m;
    else if (!res.width) res.width = m;
    else res.color ??= m;
  }
  return res;
}

// `padding: var(--p)` où --p vaut « 12px 24px » : on lit les morceaux de la variable.
function eclater(morceaux, finale) {
  if (morceaux.length !== 1 || !finale) return morceaux;
  const lit = finale(morceaux[0]);
  const parties = lit ? decouper(lit) : [];
  return parties.length > 1 ? parties : morceaux;
}

// Dans la déclaration `decl`, quel morceau règle la propriété `longhand` ? undefined si elle ne la règle pas.
export function piecePour(decl, longhand, finale) {
  const { nom, valeur } = decl;
  if (nom === longhand) return valeur;
  if (ALIAS[nom] === longhand) return valeur;
  if (BOITES[nom]?.includes(longhand)) {
    const morceaux = eclater(decouper(valeur.split("/")[0]), finale);
    return etendreRaccourci(morceaux)[BOITES[nom].indexOf(longhand)];
  }
  if (PAIRES[nom]?.includes(longhand)) return etendrePaire(eclater(decouper(valeur), finale))[PAIRES[nom].indexOf(longhand)];
  const bord = /^(border|border-(top|right|bottom|left)|outline)$/.exec(nom);
  if (bord) {
    const cote = bord[2];
    const cible = /^(border-(top|right|bottom|left)-|outline-)(width|style|color)$/.exec(longhand);
    if (!cible) return undefined;
    if (nom === "outline" ? cible[1] !== "outline-" : cible[1] === "outline-" || (cote && cible[2] !== cote)) return undefined;
    const parties = classerBordure(decouper(valeur), finale);
    const defauts = { width: "medium", style: "none", color: "currentcolor" };
    return parties[cible[3]] ?? defauts[cible[3]];
  }
  if (nom === "background" && longhand === "background-color") {
    const m = decouper(valeur);
    return m.length === 1 ? m[0] : m.find((x) => lireCouleur(x) || estVarSeule(x));
  }
  return undefined;
}

// Dans une liste de couches (priorité croissante), la déclaration gagnante pour `longhand`.
function gagnante(couches, longhand, finale) {
  let meilleure = null;
  for (const couche of couches) {
    for (const d of couche.decls) {
      const piece = piecePour(d, longhand, finale);
      if (piece === undefined) continue;
      // Une déclaration !important l'emporte sur une normale ; à égalité, la plus tardive.
      if (!meilleure || d.important || !meilleure.important) meilleure = { piece, selecteur: couche.selecteur, important: d.important };
    }
  }
  return meilleure;
}

// Déclaration gagnante d'une propriété pour l'élément, avec héritage optionnel.
export function declaration(couches, longhand, { herite = false } = {}) {
  const finale = (m) => suivreChaine(m, couches).finale;
  const propre = gagnante(couches.proprio, longhand, finale);
  if (propre || !herite) return propre;
  for (const h of couches.heritees) {
    const g = gagnante(h, longhand, finale);
    if (g) return g;
  }
  return null;
}

// Suit « var(--a) -> var(--b) -> valeur » : variables traversées, dernière valeur écrite, et si elle est composée (calc…).
export function suivreChaine(piece, couches) {
  const variables = [];
  let courant = piece;
  let composite = false;
  for (let i = 0; i < 20 && courant != null; i++) {
    const v = lireVar(courant);
    if (!v) return { variables, finale: courant, composite };
    if (!estVarSeule(courant)) {
      // Une variable dont la valeur est un calcul (calc(… var(--x) …)) est la dernière variable de la chaîne :
      // les variables du calcul sont un détail d'écriture. Sur la déclaration elle-même, on garde la première.
      if (variables.length) return { variables, finale: courant, composite: false };
      variables.push(v.nom);
      return { variables, finale: courant, composite: true };
    }
    variables.push(v.nom);
    const suite = declaration(couches, v.nom, { herite: true });
    if (!suite) return { variables, finale: v.repli, composite };
    courant = suite.piece;
  }
  return { variables, finale: null, composite };
}
