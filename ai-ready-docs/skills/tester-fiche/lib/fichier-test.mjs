// Lecture et validation du fichier de test d'une fiche (tests/<composant>.json).
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const TYPES_DEMANDE = ["choix", "piege", "sans-reponse", "code", "frontiere"];
export const CLES_ATTENDU = [
  "composant", "props", "affiche", "signale", "libelle", "elements", "codeValide", "aLaMain",
  // Extensions du format, voir le SKILL.md.
  "ou", "explicationInterdit", "codeInterdit",
];
const CLES_LIBELLE = ["regex", "interdit", "maxMots", "maxCaracteres"];
const CLES_ELEMENT = ["composant", "props", "libelle"];

// Le dossier ai-ready-docs du repo : celui qui contient skills/.
export const RACINE_PAR_DEFAUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

const estObjet = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const estListeDeTextes = (v) => Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === "string");

function validerRegex(valeur, chemin, erreurs) {
  if (typeof valeur !== "string") return erreurs.push(`${chemin} : une expression régulière sous forme de texte est attendue`);
  try {
    new RegExp(valeur, "i");
  } catch (e) {
    erreurs.push(`${chemin} : expression régulière invalide (${e.message})`);
  }
}

function validerLibelle(r, chemin, erreurs) {
  if (!estObjet(r)) return erreurs.push(`${chemin} : un objet est attendu (${CLES_LIBELLE.join(", ")})`);
  for (const [cle, valeur] of Object.entries(r)) {
    if (!CLES_LIBELLE.includes(cle)) erreurs.push(`${chemin}.${cle} : clé inconnue (attendues : ${CLES_LIBELLE.join(", ")})`);
    else if (cle === "regex" || cle === "interdit") validerRegex(valeur, `${chemin}.${cle}`, erreurs);
    else if (!Number.isInteger(valeur) || valeur < 1) erreurs.push(`${chemin}.${cle} : un entier positif est attendu`);
  }
}

function validerProps(p, chemin, erreurs) {
  if (!estObjet(p)) return erreurs.push(`${chemin} : un objet {prop: [valeurs]} est attendu`);
  for (const [cle, valeur] of Object.entries(p)) {
    const liste = Array.isArray(valeur) ? valeur : [valeur];
    if (liste.length === 0 || liste.some((v) => !["string", "number", "boolean"].includes(typeof v))) {
      erreurs.push(`${chemin}.${cle} : une liste de valeurs (texte, nombre ou booléen) est attendue`);
    }
  }
}

function validerComposant(c, chemin, erreurs) {
  if (typeof c === "string") return;
  if (!estListeDeTextes(c)) erreurs.push(`${chemin} : une liste de noms de composants est attendue`);
}

function validerAttendu(a, chemin, erreurs) {
  if (!estObjet(a)) return erreurs.push(`${chemin} : un objet est attendu`);
  if (Object.keys(a).length === 0) erreurs.push(`${chemin} : au moins une règle est attendue (${CLES_ATTENDU.join(", ")})`);
  for (const [cle, v] of Object.entries(a)) {
    const ici = `${chemin}.${cle}`;
    switch (cle) {
      case "composant": validerComposant(v, ici, erreurs); break;
      case "props": validerProps(v, ici, erreurs); break;
      case "affiche": case "signale": case "codeValide":
        if (typeof v !== "boolean") erreurs.push(`${ici} : true ou false est attendu`);
        break;
      case "libelle": validerLibelle(v, ici, erreurs); break;
      case "elements":
        if (!Array.isArray(v) || v.length === 0) { erreurs.push(`${ici} : une liste d'éléments attendus est attendue`); break; }
        v.forEach((e, i) => {
          if (!estObjet(e)) return erreurs.push(`${ici}[${i}] : un objet est attendu`);
          for (const [k, x] of Object.entries(e)) {
            if (!CLES_ELEMENT.includes(k)) erreurs.push(`${ici}[${i}].${k} : clé inconnue (attendues : ${CLES_ELEMENT.join(", ")})`);
            else if (k === "composant") validerComposant(x, `${ici}[${i}].${k}`, erreurs);
            else if (k === "props") validerProps(x, `${ici}[${i}].${k}`, erreurs);
            else validerLibelle(x, `${ici}[${i}].${k}`, erreurs);
          }
        });
        break;
      case "aLaMain":
        if (typeof v !== "string" || !v.trim()) erreurs.push(`${ici} : la consigne de notation (texte) est attendue`);
        break;
      case "ou":
        if (!Array.isArray(v) || v.length < 2) { erreurs.push(`${ici} : une liste d'au moins deux réponses attendues est attendue`); break; }
        v.forEach((alt, i) => validerAttendu(alt, `${ici}[${i}]`, erreurs));
        break;
      case "explicationInterdit": validerRegex(v, ici, erreurs); break;
      case "codeInterdit":
        if (!estListeDeTextes(v)) erreurs.push(`${ici} : une liste de noms de props est attendue`);
        break;
      default:
        erreurs.push(`${ici} : clé inconnue (attendues : ${CLES_ATTENDU.join(", ")})`);
    }
  }
}

// Rend la liste des erreurs, vide si le fichier est valide.
export function validerTest(t) {
  const erreurs = [];
  if (!estObjet(t)) return ["le fichier doit contenir un objet JSON"];
  if (typeof t.composant !== "string" || !t.composant.trim()) erreurs.push("composant : le nom du composant est attendu");
  if (!estListeDeTextes(t.fiches)) erreurs.push("fiches : une liste de chemins est attendue, la première est la fiche testée");
  if (t.voisines !== undefined && !(Array.isArray(t.voisines) && t.voisines.every((x) => typeof x === "string"))) {
    erreurs.push("voisines : une liste de chemins est attendue");
  }
  if (!estListeDeTextes(t.modeles)) erreurs.push("modeles : une liste de modèles est attendue");
  if (!Number.isInteger(t.passages) || t.passages < 1) erreurs.push("passages : un entier supérieur ou égal à 1 est attendu");
  if (!Array.isArray(t.demandes) || t.demandes.length === 0) {
    erreurs.push("demandes : une liste de demandes est attendue");
  } else {
    const ids = new Set();
    t.demandes.forEach((d, i) => {
      const ici = `demandes[${i}]`;
      if (!estObjet(d)) return erreurs.push(`${ici} : un objet est attendu`);
      if (!Number.isInteger(d.id) || d.id < 1) erreurs.push(`${ici}.id : un entier supérieur ou égal à 1 est attendu`);
      else if (ids.has(d.id)) erreurs.push(`${ici}.id : le numéro ${d.id} est déjà pris`);
      else ids.add(d.id);
      if (!TYPES_DEMANDE.includes(d.type)) erreurs.push(`${ici}.type : « ${d.type} » inconnu (attendus : ${TYPES_DEMANDE.join(", ")})`);
      if (typeof d.demande !== "string" || !d.demande.trim()) erreurs.push(`${ici}.demande : le texte de la demande est attendu`);
      if (d.source !== undefined && typeof d.source !== "string") erreurs.push(`${ici}.source : un texte est attendu (fichier:ligne)`);
      validerAttendu(d.attendu, `${ici}.attendu`, erreurs);
    });
  }
  return erreurs;
}

export function lireTest(chemin) {
  let texte;
  try {
    texte = readFileSync(chemin, "utf8");
  } catch (e) {
    throw new Error(`Fichier de test illisible : ${chemin} (${e.code ?? e.message})`);
  }
  let test;
  try {
    test = JSON.parse(texte);
  } catch (e) {
    throw new Error(`Le fichier de test n'est pas du JSON valide : ${chemin} (${e.message})`);
  }
  const erreurs = validerTest(test);
  if (erreurs.length) {
    throw new Error(`Fichier de test invalide : ${chemin}\n` + erreurs.map((x) => `  - ${x}`).join("\n"));
  }
  return test;
}
