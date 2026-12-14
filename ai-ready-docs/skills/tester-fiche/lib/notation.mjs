// Notation d'une réponse contre l'attendu d'une demande.
import { analyserJsx, verifierCode } from "./jsx.mjs";

const liste = (v) => (Array.isArray(v) ? v : [v]);
const vide = (v) => v === null || v === undefined || (typeof v === "string" && /^\s*(null|aucun|aucune|rien|néant|-)?\s*\.?\s*$/i.test(v));

// Une phrase de l'explication qui dit que les fiches ne répondent pas, ou qu'il faut voir avec l'équipe design system.
const SIGNALE_DANS_EXPLICATION = new RegExp(
  [
    "ne (pr[ée]cis|dit|mentionn|documente|tranch|couvr|traite|r[ée]pond|d[ée]finit|indique)",
    "n'(est|a) pas (pr[ée]cis|document|indiqu|d[ée]fini|trait|couvert|tranch)",
    "pas (pr[ée]cis[ée]|document[ée]|indiqu[ée]|d[ée]fini|couvert|tranch[ée])",
    "non (document|pr[ée]cis|d[ée]fini)",
    "aucune (r[èe]gle|indication|information|mention|pr[ée]cision)",
    "voir avec", "[ée]quipe (du )?(design system|ds|canop[ée]e)", "design system team",
  ].join("|"),
  "i",
);

function nomComposants(attendu) {
  return liste(attendu).map(String);
}

function noterLibelle(libelle, regles) {
  const echecs = [];
  if (typeof libelle !== "string" || !libelle.trim()) return ["libellé absent"];
  const l = libelle.trim();
  if (regles.regex && !new RegExp(regles.regex, "i").test(l)) echecs.push(`libellé « ${l} » ne correspond pas à /${regles.regex}/`);
  const interdit = regles.interdit && l.match(new RegExp(regles.interdit, "i"));
  if (interdit) echecs.push(`libellé « ${l} » contient « ${interdit[0]} », interdit`);
  if (regles.maxMots && l.split(/\s+/).length > regles.maxMots) echecs.push(`libellé « ${l} » dépasse ${regles.maxMots} mots`);
  if (regles.maxCaracteres && l.length > regles.maxCaracteres) echecs.push(`libellé « ${l} » dépasse ${regles.maxCaracteres} caractères`);
  return echecs;
}

function propsOk(propsAttendues, propsReelles, prefixe = "") {
  const echecs = [];
  for (const [cle, valeurs] of Object.entries(propsAttendues)) {
    const reelle = propsReelles?.[cle];
    const acceptees = liste(valeurs).map(String);
    if (reelle === undefined || reelle === null || !acceptees.includes(String(reelle))) {
      echecs.push(`${prefixe}prop ${cle} : ${reelle === undefined || reelle === null ? "absente" : `« ${reelle} »`}, attendu ${acceptees.map((v) => `« ${v} »`).join(" ou ")}`);
    }
  }
  return echecs;
}

function elementOk(attendu, reel) {
  const echecs = [];
  if (attendu.composant && !nomComposants(attendu.composant).includes(String(reel?.composant))) {
    echecs.push(`composant « ${reel?.composant ?? "absent"} »`);
  }
  if (attendu.props) echecs.push(...propsOk(attendu.props, reel?.props));
  if (attendu.libelle) echecs.push(...noterLibelle(reel?.libelle, attendu.libelle));
  return echecs;
}

// Appariement sans ordre : chaque élément attendu prend un élément réel distinct. Rend true s'il en existe un.
function apparier(attendus, reels, i = 0, pris = new Set()) {
  if (i === attendus.length) return true;
  for (let k = 0; k < reels.length; k++) {
    if (pris.has(k) || elementOk(attendus[i], reels[k]).length) continue;
    pris.add(k);
    if (apparier(attendus, reels, i + 1, pris)) return true;
    pris.delete(k);
  }
  return false;
}

// Rend { echecs: [...], aLaMain: [...], nonVerifie: [...], code }.
function appliquer(attendu, reponse, contexte) {
  const sortie = { echecs: [], aLaMain: [], nonVerifie: [], code: null };
  for (const [cle, regle] of Object.entries(attendu)) {
    switch (cle) {
      case "composant": {
        const acceptes = nomComposants(regle);
        if (!acceptes.includes(String(reponse.composant))) sortie.echecs.push(`composant « ${reponse.composant ?? "null"} », attendu ${acceptes.join(" ou ")}`);
        break;
      }
      case "props":
        sortie.echecs.push(...propsOk(regle, reponse.props));
        break;
      case "affiche":
        if (reponse.affiche !== regle) sortie.echecs.push(`affiche ${reponse.affiche}, attendu ${regle}`);
        break;
      case "signale": {
        const dit = !vide(reponse.nonDocumente);
        const dansExplication = SIGNALE_DANS_EXPLICATION.test(reponse.explication ?? "");
        if (regle && !dit && !dansExplication) sortie.echecs.push("manque non signalé");
        if (regle && !dit && dansExplication) sortie.signaleDansExplication = true;
        if (!regle && dit) sortie.echecs.push("manque signalé alors que la fiche répond");
        break;
      }
      case "libelle":
        sortie.echecs.push(...noterLibelle(reponse.libelle, regle));
        break;
      case "elements": {
        const reels = Array.isArray(reponse.elements) ? reponse.elements : [];
        if (reels.length !== regle.length) {
          sortie.echecs.push(`${reels.length} élément(s), attendu ${regle.length}`);
        } else if (!apparier(regle, reels)) {
          sortie.echecs.push("les éléments ne correspondent pas à ceux attendus");
        }
        break;
      }
      case "codeValide": {
        const declares = [reponse.composant, ...(Array.isArray(reponse.elements) ? reponse.elements.map((e) => e?.composant) : [])].filter(Boolean);
        const controle = verifierCode(reponse.code, contexte.api, declares);
        sortie.code = controle;
        if (controle.statut === "ko") sortie.echecs.push(...controle.problemes);
        else if (controle.statut === "non-verifie") sortie.nonVerifie.push("code non vérifié (pas de --api)");
        break;
      }
      case "codeInterdit": {
        // Le composant visé est celui que la même règle attend, sinon celui que la réponse annonce.
        const cibles = attendu.composant !== undefined ? nomComposants(attendu.composant) : [String(reponse.composant)];
        for (const balise of analyserJsx(reponse.code)) {
          if (!cibles.includes(balise.composant)) continue;
          for (const { nom } of balise.attributs) {
            if (regle.includes(nom)) sortie.echecs.push(`prop interdite : ${balise.composant} ${nom}`);
          }
        }
        break;
      }
      case "aLaMain":
        sortie.aLaMain.push(regle);
        break;
      case "explicationInterdit":
        if (new RegExp(regle, "i").test(reponse.explication ?? "")) sortie.echecs.push(`l'explication contient /${regle}/`);
        break;
      case "ou": {
        const essais = regle.map((alt) => appliquer(alt, reponse, contexte));
        const bon = essais.find((e) => e.echecs.length === 0);
        if (bon) {
          sortie.aLaMain.push(...bon.aLaMain);
          sortie.nonVerifie.push(...bon.nonVerifie);
          sortie.code ??= bon.code;
        } else {
          sortie.echecs.push("aucune des réponses acceptées : " + essais.map((e, i) => `(${i + 1}) ${e.echecs.join(", ")}`).join(" ; "));
        }
        break;
      }
      default:
        throw new Error(`Règle inconnue dans attendu : ${cle}`);
    }
  }
  return sortie;
}

// Note une réponse. statut : "ok", "ko", "a-noter" (consigne aLaMain) ou "non-verifie" (code sans --api), les deux
// derniers seulement quand aucune autre règle n'échoue. Une réponse absente (reponse null) est ko.
export function noterReponse(demande, reponse, contexte = {}) {
  if (!reponse) return { statut: "ko", echecs: ["aucune réponse pour cette demande"] };
  const r = appliquer(demande.attendu, reponse, contexte);
  const resultat = { statut: "ok", echecs: r.echecs };
  if (r.signaleDansExplication) resultat.signaleDansExplication = true;
  if (r.code) resultat.code = r.code;
  if (r.echecs.length) resultat.statut = "ko";
  else if (r.aLaMain.length) {
    resultat.statut = "a-noter";
    resultat.consigneNotation = r.aLaMain.join("\n");
  } else if (r.nonVerifie.length) {
    resultat.statut = "non-verifie";
    resultat.notes = r.nonVerifie;
  }
  return resultat;
}

// Les noms de props que l'attendu note, y compris dans ses alternatives (ou) et ses éléments.
function proprietesNotees(attendu, noms = new Set()) {
  if (attendu?.props) Object.keys(attendu.props).forEach((k) => noms.add(k));
  (attendu?.elements ?? []).forEach((e) => proprietesNotees(e, noms));
  (attendu?.ou ?? []).forEach((a) => proprietesNotees(a, noms));
  return noms;
}

// Vrai si l'attendu, ou l'une de ses alternatives (ou), contient cette clé.
const aLaCle = (attendu, cle) => attendu?.[cle] !== undefined || (attendu?.ou ?? []).some((a) => aLaCle(a, cle));

// Signature d'une réponse pour détecter les divergences entre passages. Elle ne reprend que ce que l'attendu de la demande
// note : le composant, les props notées (pas href ou id), affiche, signale, et les éléments (composant et props notées,
// sans libellé, triés). Sans attendu, elle reprend tout, comme avant.
export function signature(reponse, attendu = null) {
  if (!reponse) return "absente";
  const notees = attendu ? proprietesNotees(attendu) : null;
  const trier = (o) => Object.fromEntries(Object.entries(o ?? {})
    .filter(([k]) => !notees || notees.has(k))
    .sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, String(v)]));
  const garde = (cle) => !attendu || aLaCle(attendu, cle);
  const elements = (Array.isArray(reponse.elements) ? reponse.elements : [])
    .map((e) => JSON.stringify({ composant: e?.composant ?? null, props: trier(e?.props) }))
    .sort();
  const sig = {};
  if (garde("composant") || garde("elements")) sig.composant = reponse.composant ?? null;
  sig.props = trier(reponse.props);
  if (garde("affiche")) sig.affiche = reponse.affiche ?? null;
  if (garde("elements")) sig.elements = elements;
  if (attendu && aLaCle(attendu, "signale")) sig.signale = !vide(reponse.nonDocumente);
  return JSON.stringify(sig);
}
