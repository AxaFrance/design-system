// Mesure d'un rendu : styles calculés (page) et déclarations gagnantes avec chaîne de var() (CDP).
import { construireCouches, declaration, suivreChaine } from "./cascade.mjs";
import { decouper } from "./css.mjs";
import { lirePx } from "./css.mjs";
import { PROPS_CSS, PROPS_HERITEES } from "./valeurs.mjs";

// Les tailles de Figma comptent la marge intérieure et la bordure. Avec `box-sizing: content-box`, Chrome calcule width, height,
// min-* et max-* sans elles : on les ajoute pour mesurer la taille rendue. `cadre` : { boxSizing, horizontal, vertical }.
const PROPS_TAILLE = { width: "horizontal", "min-width": "horizontal", "max-width": "horizontal", height: "vertical", "min-height": "vertical", "max-height": "vertical" };
export function tailleRendue(calcule, cadre) {
  if (!cadre || cadre.boxSizing !== "content-box") return calcule;
  const sortie = { ...calcule };
  for (const [prop, axe] of Object.entries(PROPS_TAILLE)) {
    const v = lirePx(sortie[prop]);
    // Un minimum de 0 ne contraint rien : il reste à 0.
    if (v !== null && /px$/.test(String(sortie[prop]).trim()) && !(prop.startsWith("min-") && v === 0)) sortie[prop] = `${v + (cadre[axe] || 0)}px`;
  }
  return sortie;
}

async function lireCalcule(page, selecteur) {
  return page.evaluate(
    ([sel, props]) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const calcule = {};
      for (const p of props) calcule[p] = cs.getPropertyValue(p);
      const px = (p) => Number.parseFloat(cs.getPropertyValue(p)) || 0;
      const cadre = {
        boxSizing: cs.getPropertyValue("box-sizing"),
        horizontal: px("padding-left") + px("padding-right") + px("border-left-width") + px("border-right-width"),
        vertical: px("padding-top") + px("padding-bottom") + px("border-top-width") + px("border-bottom-width"),
      };
      return { tag: el.tagName.toLowerCase(), largeur: r.width, hauteur: r.height, calcule, cadre };
    },
    [selecteur, PROPS_CSS],
  );
}

function detailChaine(piece, couches, selecteur) {
  const c = suivreChaine(piece, couches);
  return { piece, selecteur, variables: c.variables, finale: c.finale, composite: c.composite };
}

// Détail de la première ombre pleine : chaîne de var() de la couleur et de l'étalement.
function detailOmbre(piece, couches, selecteur) {
  const base = detailChaine(piece, couches, selecteur);
  const premiere = decouper(piece, ",")[0] || "";
  const parties = decouper(premiere);
  const nus = parties.map((p) => ({ p, c: suivreChaine(p, couches) }));
  const couleur = nus.find((x) => /^(#|rgb|hsl|color)/i.test(x.c.finale || "") || /^(currentcolor|transparent)$/i.test(x.c.finale || ""));
  const longueurs = nus.filter((x) => x !== couleur && x.p !== "inset");
  const etal = longueurs[3];
  const mk = (x) => (x ? { piece: x.p, selecteur, variables: x.c.variables, finale: x.c.finale, composite: x.c.composite } : null);
  return { ...base, couleur: mk(couleur), etalement: mk(etal) };
}

// Mesure un calque : { existe, tag, largeur, hauteur, calcule, decl }.
export async function mesurerCalque(session, selecteurComplet, nodeIdRacine) {
  const { page, cdp } = session;
  const brut = await lireCalcule(page, selecteurComplet);
  if (!brut) return { existe: false, selecteur: selecteurComplet };
  const { cadre, ...info } = brut;
  info.calcule = tailleRendue(info.calcule, cadre);
  const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: nodeIdRacine, selector: selecteurComplet });
  const decl = {};
  if (nodeId) {
    const matched = await cdp.send("CSS.getMatchedStylesForNode", { nodeId });
    const couches = construireCouches(matched);
    for (const p of PROPS_CSS) {
      const d = declaration(couches, p, { herite: PROPS_HERITEES.includes(p) });
      if (!d) continue;
      decl[p] = p === "box-shadow" ? detailOmbre(d.piece, couches, d.selecteur) : detailChaine(d.piece, couches, d.selecteur);
    }
  }
  return { existe: true, selecteur: selecteurComplet, ...info, decl };
}

// Force une pseudo-classe sur l'élément racine, puis la relâche.
// Le document ne doit pas être relu entre le forçage et la mesure : relire le document efface les états forcés.
export async function forcerEtat(session, nodeIdDocument, selecteurRacine, etat) {
  const { cdp } = session;
  const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: nodeIdDocument, selector: selecteurRacine });
  if (!nodeId) return null;
  await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: etat ? [etat] : [] });
  return nodeId;
}

export async function racineDocument(session) {
  const { root } = await session.cdp.send("DOM.getDocument", { depth: 0 });
  return root.nodeId;
}

// Marge à ajouter de chaque côté de la capture pour y inclure l'anneau de focus (outline) et les ombres (box-shadow).
// `style` : { "outline-style", "outline-width", "outline-offset", "box-shadow" } tels que Chrome les calcule.
export function margeCapture(style) {
  let outline = 0;
  const visible = style["outline-style"] && !["none", "hidden"].includes(style["outline-style"]);
  if (visible) outline = Math.max(0, (lirePx(style["outline-width"]) || 0) + (lirePx(style["outline-offset"]) || 0));
  let ombre = 0;
  const texte = style["box-shadow"];
  if (texte && texte !== "none") {
    for (const une of texte.split(/,(?![^(]*\))/)) {
      if (/\binset\b/.test(une)) continue;
      const parties = une.trim().match(/(?:[^\s(]+\([^)]*\)|\S+)/g) || [];
      const [x = 0, y = 0, flou = 0, etalement = 0] = parties.map((p) => lirePx(p)).filter((v) => v !== null);
      const etendue = Math.max(0, flou + etalement);
      ombre = Math.max(ombre, etendue + Math.abs(x), etendue + Math.abs(y));
    }
  }
  return Math.ceil(Math.max(outline, ombre));
}

// Lit le contour et l'ombre d'un élément dans la page.
export async function lireMargeCapture(page, selecteur) {
  const style = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    return Object.fromEntries(["outline-style", "outline-width", "outline-offset", "box-shadow"].map((p) => [p, cs.getPropertyValue(p)]));
  }, selecteur);
  return style ? margeCapture(style) : 0;
}

// Capture un élément, agrandi de la marge de son anneau de focus et de ses ombres.
export async function capturerElement(page, selecteur) {
  const loc = page.locator(selecteur).first();
  const marge = await lireMargeCapture(page, selecteur);
  if (!marge) return loc.screenshot({ animations: "disabled" });
  await loc.scrollIntoViewIfNeeded();
  const b = await loc.boundingBox();
  const x = Math.max(0, b.x - marge);
  const y = Math.max(0, b.y - marge);
  return page.screenshot({ animations: "disabled", clip: { x, y, width: b.width + (b.x - x) + marge, height: b.height + (b.y - y) + marge } });
}

// Remplace le texte des nœuds texte de l'élément (pas ceux de ses enfants) : le premier reçoit le texte, les autres sont vidés.
// Retourne le nombre de nœuds modifiés.
export async function remplacerLibelle(page, selecteurComplet, texte) {
  return page.evaluate(([sel, t]) => {
    const el = document.querySelector(sel);
    if (!el) return 0;
    const noeuds = [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim() !== "");
    const vides = [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE && !noeuds.includes(n));
    noeuds.forEach((n, i) => { n.nodeValue = i === 0 ? t : ""; });
    if (noeuds.length > 1) vides.forEach((n) => { n.nodeValue = ""; });
    return noeuds.length;
  }, [selecteurComplet, texte]);
}
