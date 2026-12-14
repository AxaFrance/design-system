// Contrôles de comportement : validation du fichier et exécution d'un contrôle sur une page Storybook.
import { arrondi, couleursProches, dimensionsProches, formaterCouleur, lireCouleur, lirePx } from "./css.mjs";
import { resoudreToken } from "./tokens.mjs";

// Délai d'un clic ou d'un survol avant de forcer : un élément qui ne reçoit pas les événements (pointer-events: none, désactivé) ne doit pas bloquer 30 s.
export const DELAI_ACTION = 2000;
const PREFIXE_TOKEN = "token:";
const ATTENDUS = ["focus", "focusVisible", "attribut", "aria", "style", "action", "present", "absent"];

// Un contrôle a-t-il besoin des tokens ? (attendu.style.valeur en « token:<nom Figma> »)
export const utiliseUnToken = (c) => typeof c.attendu?.style?.valeur === "string" && c.attendu.style.valeur.startsWith(PREFIXE_TOKEN);

// Compare la valeur calculée d'une propriété à un token résolu, avec les tolérances de comparer.mjs.
// Retourne { ok, calcule } ; calcule est la valeur lisible (couleur en hexadécimal, longueur en px).
export function comparerAuToken(attendu, calcule) {
  if (calcule === null || calcule === undefined || calcule === "") return { ok: false, calcule: String(calcule ?? "") };
  if (attendu.kind === "couleur") {
    const v = lireCouleur(calcule);
    return { ok: !!v && couleursProches(v, attendu.rgba), calcule: v ? formaterCouleur(v) : calcule };
  }
  if (attendu.kind === "px") {
    const v = lirePx(calcule);
    return { ok: v !== null && dimensionsProches(v, attendu.px), calcule: v !== null ? `${arrondi(v)} px` : calcule };
  }
  if (attendu.kind === "nombre") {
    const v = Number.parseFloat(calcule);
    return { ok: Number.isFinite(v) && Math.abs(v - attendu.n) <= (attendu.tol ?? 0.5), calcule };
  }
  const premiere = (t) => String(t ?? "").split(",")[0].trim().replace(/^["']|["']$/g, "").toLowerCase();
  return { ok: premiere(calcule) === premiere(attendu.texte), calcule };
}

const ETAPES = ["touche", "clic", "survol"];

export function validerControles(c) {
  if (!Array.isArray(c)) return ["Le fichier doit contenir une liste de contrôles."];
  const e = [];
  c.forEach((x, i) => {
    const o = `controles[${i}]`;
    if (!x || typeof x !== "object") return e.push(`${o} doit être un objet.`);
    if (typeof x.nom !== "string" || !x.nom) e.push(`${o}.nom est obligatoire.`);
    if (typeof x.story !== "string" || !x.story) e.push(`${o}.story est obligatoire.`);
    if (x.args !== undefined && (typeof x.args !== "object" || Array.isArray(x.args))) e.push(`${o}.args doit être un objet.`);
    if (!Array.isArray(x.etapes ?? [])) e.push(`${o}.etapes doit être une liste.`);
    (x.etapes || []).forEach((s, j) => {
      const cles = Object.keys(s || {}).filter((k) => ETAPES.includes(k));
      if (cles.length !== 1 || typeof s[cles[0]] !== "string") e.push(`${o}.etapes[${j}] doit contenir une seule action parmi ${ETAPES.join(", ")} (texte).`);
    });
    if (!x.attendu || typeof x.attendu !== "object" || !Object.keys(x.attendu).length) e.push(`${o}.attendu est obligatoire.`);
    else {
      for (const k of Object.keys(x.attendu)) if (!ATTENDUS.includes(k)) e.push(`${o}.attendu.${k} est inconnu (attendus : ${ATTENDUS.join(", ")}).`);
      const ac = x.attendu.action;
      if (ac && (typeof ac.nom !== "string" || !ac.nom || typeof ac.appelee !== "boolean")) e.push(`${o}.attendu.action demande nom (texte) et appelee (true ou false).`);
      for (const k of ["present", "absent"]) if (k in x.attendu && (typeof x.attendu[k] !== "string" || !x.attendu[k])) e.push(`${o}.attendu.${k} doit être un sélecteur CSS (texte), relatif à la racine de la story.`);
      const a = x.attendu.attribut;
      if (a && (typeof a.selecteur !== "string" || typeof a.nom !== "string" || !("valeur" in a))) e.push(`${o}.attendu.attribut demande selecteur, nom et valeur (null si l'attribut doit être absent).`);
      const s = x.attendu.style;
      if (s && (typeof s.selecteur !== "string" || typeof s.propriete !== "string" || typeof s.valeur !== "string")) e.push(`${o}.attendu.style demande selecteur, propriete et valeur (la valeur peut s'écrire « ${PREFIXE_TOKEN}<nom Figma> », comme « ${PREFIXE_TOKEN}color/blue/400 »).`);
    }
  });
  return e;
}

// Joue un contrôle ; la story est déjà ouverte avec ses args. `tokens` : Map des tokens, pour les valeurs « token:… ».
// Retourne { ok, obtenu: [lignes], notes: [textes] }.
export async function jouerControle(session, controle, racine, { tokens } = {}) {
  const { page } = session;
  const sel = (s) => `${racine} ${s}`;
  const notes = [];
  const a = controle.attendu;
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.activeElement?.blur?.());
  if (a.action) {
    // Les actions de Storybook passent par le canal de la page : on les note pendant les étapes.
    await page.evaluate(() => {
      window.__actionsAppelees = [];
      window.__STORYBOOK_PREVIEW__.channel.on("storybook/actions/action-event", (e) => window.__actionsAppelees.push(e?.data?.name ?? e?.id ?? ""));
    });
  }
  // Clic ou survol : délai court, puis repli en forçant, pour un élément qui ne reçoit pas les événements.
  const sur = async (verbe, selecteur) => {
    try {
      await page[verbe](sel(selecteur), { timeout: DELAI_ACTION });
    } catch (e) {
      if (!/Timeout/i.test(e.message)) throw e;
      await page[verbe](sel(selecteur), { force: true });
      notes.push(`${verbe === "click" ? "clic" : "survol"} sur « ${selecteur} » forcé après ${DELAI_ACTION / 1000} s : l'élément ne reçoit pas les événements`);
    }
  };
  for (const etape of controle.etapes || []) {
    if (etape.touche) await page.keyboard.press(etape.touche);
    else if (etape.clic) await sur("click", etape.clic);
    else if (etape.survol) await sur("hover", etape.survol);
  }
  const verifs = [];
  if ("focus" in a) {
    const r = await page.evaluate(([attendu, rac]) => {
      const el = document.activeElement;
      const decrit = el ? `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}` : "aucun";
      if (attendu === "body") return { ok: el === document.body || el === null, obtenu: decrit };
      const cible = document.querySelector(`${rac} ${attendu}`);
      return { ok: !!cible && el === cible, obtenu: decrit };
    }, [a.focus, racine]);
    verifs.push({ ok: r.ok, texte: `focus attendu sur « ${a.focus} », obtenu sur « ${r.obtenu} »` });
  }
  if ("focusVisible" in a) {
    const v = await page.evaluate(() => !!document.activeElement && document.activeElement.matches(":focus-visible"));
    verifs.push({ ok: v === a.focusVisible, texte: `:focus-visible attendu ${a.focusVisible}, obtenu ${v}` });
  }
  if (a.attribut) {
    const v = await page.evaluate(([s, n]) => document.querySelector(s)?.getAttribute(n) ?? null, [sel(a.attribut.selecteur), a.attribut.nom]);
    const existe = await page.evaluate((s) => !!document.querySelector(s), sel(a.attribut.selecteur));
    verifs.push({ ok: existe && v === a.attribut.valeur, texte: existe ? `attribut ${a.attribut.nom} attendu ${JSON.stringify(a.attribut.valeur)}, obtenu ${JSON.stringify(v)}` : `élément « ${a.attribut.selecteur} » introuvable` });
  }
  if (a.aria) {
    const snap = await page.locator(racine).ariaSnapshot();
    verifs.push({ ok: snap.includes(a.aria), texte: `arbre d'accessibilité attendu avec « ${a.aria} », obtenu : ${snap.replace(/\s+/g, " ").slice(0, 160)}` });
  }
  if (a.style) {
    const v = await page.evaluate(([s, p]) => { const el = document.querySelector(s); return el ? getComputedStyle(el).getPropertyValue(p) : null; }, [sel(a.style.selecteur), a.style.propriete]);
    if (v === null) verifs.push({ ok: false, texte: `élément « ${a.style.selecteur} » introuvable` });
    else if (a.style.valeur.startsWith(PREFIXE_TOKEN)) {
      const nom = a.style.valeur.slice(PREFIXE_TOKEN.length).trim();
      const attendu = tokens ? resoudreToken(tokens, nom) : null;
      if (!attendu) verifs.push({ ok: false, texte: `token « ${nom} » introuvable dans les tokens` });
      else {
        const r = comparerAuToken(attendu, v);
        verifs.push({ ok: r.ok, texte: `${a.style.propriete} attendu le token ${nom} (${texteToken(attendu)}), obtenu ${r.calcule}` });
      }
    } else verifs.push({ ok: v === a.style.valeur, texte: `${a.style.propriete} attendu ${a.style.valeur}, obtenu ${v}` });
  }
  if (a.action) {
    const appelees = await page.evaluate(() => window.__actionsAppelees || []);
    const nb = appelees.filter((n) => n === a.action.nom).length;
    verifs.push({ ok: (nb > 0) === a.action.appelee, texte: `action ${a.action.nom} attendue ${a.action.appelee ? "appelée" : "non appelée"}, obtenue ${nb > 0 ? "appelée" : "non appelée"}${appelees.length ? ` (actions vues : ${[...new Set(appelees)].join(", ")})` : ""}` });
  }
  for (const [cle, voulu] of [["present", true], ["absent", false]]) {
    if (!(cle in a)) continue;
    const existe = await page.evaluate((s) => !!document.querySelector(s), sel(a[cle]));
    verifs.push({ ok: existe === voulu, texte: `élément « ${a[cle]} » attendu ${voulu ? "présent" : "absent"}, obtenu ${existe ? "présent" : "absent"}` });
  }
  return { ok: verifs.every((x) => x.ok), obtenu: verifs, notes };
}

function texteToken(a) {
  if (a.kind === "couleur") return formaterCouleur(a.rgba);
  if (a.kind === "px") return `${arrondi(a.px)} px`;
  if (a.kind === "nombre") return String(a.n);
  return a.texte ?? "";
}
