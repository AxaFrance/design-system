// Analyse du JSX d'une réponse et contrôle contre l'API Storybook (sortie de lire-storybook.mjs).
import { readFileSync } from "node:fs";

// Attributs HTML ou React standard, jamais comptés comme props inventées.
const ATTRIBUTS_STANDARD = new Set([
  "children", "className", "id", "type", "key", "style", "ref", "role", "href", "title", "name", "value",
  "disabled", "tabIndex", "target", "rel", "htmlFor", "placeholder", "autoFocus", "form", "lang", "dir",
  "hidden", "draggable", "slot", "download", "checked", "defaultValue", "defaultChecked", "readOnly",
  "required", "max", "min", "step", "src", "alt", "width", "height", "label", "dangerouslySetInnerHTML",
]);

export function estAttributStandard(nom) {
  return ATTRIBUTS_STANDARD.has(nom) || /^(aria-|data-)/.test(nom) || /^on[A-Z]/.test(nom);
}

const estIdent = (c) => c !== undefined && /[\w$]/.test(c);

// Saute une chaîne ou un gabarit qui commence en i, rend l'index qui suit.
function sauterChaine(s, i) {
  const q = s[i];
  i++;
  while (i < s.length && s[i] !== q) {
    if (s[i] === "\\") i++;
    i++;
  }
  return i + 1;
}

// Saute une accolade ouvrante en i et tout ce qu'elle contient, rend l'index qui suit.
function sauterAccolades(s, i) {
  let profondeur = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "'" || c === '"' || c === "`") { i = sauterChaine(s, i); continue; }
    if (c === "{") profondeur++;
    if (c === "}") { profondeur--; if (profondeur === 0) return i + 1; }
    i++;
  }
  return i;
}

// Si l'expression est un littéral (texte, nombre, booléen), rend sa valeur en texte, sinon undefined.
function valeurLitterale(expression) {
  const e = expression.trim();
  let m = e.match(/^(["'])((?:\\.|(?!\1).)*)\1$/s);
  if (m) return m[2];
  m = e.match(/^`([^`$]*)`$/s);
  if (m) return m[1];
  if (/^-?\d+(\.\d+)?$/.test(e) || e === "true" || e === "false") return e;
  return undefined;
}

// Rend [{ composant, attributs: [{ nom, litteral }] }] pour chaque balise qui commence par une majuscule.
export function analyserJsx(code) {
  const balises = [];
  if (typeof code !== "string") return balises;
  let i = 0;
  while (i < code.length) {
    const c = code[i];
    if (c === "'" || c === '"' || c === "`") {
      // Une apostrophe dans un texte de JSX n'ouvre pas une chaîne : on ne saute que les guillemets doubles et les gabarits.
      if (c !== "'") { i = sauterChaine(code, i); continue; }
    }
    if (c !== "<" || !/[A-Z]/.test(code[i + 1] ?? "") || estIdent(code[i - 1])) { i++; continue; }
    let j = i + 1;
    while (/[\w$.]/.test(code[j] ?? "")) j++;
    const composant = code.slice(i + 1, j);
    const attributs = [];
    const imbriquees = [];
    while (j < code.length) {
      while (/\s/.test(code[j] ?? "")) j++;
      if (code[j] === ">" || (code[j] === "/" && code[j + 1] === ">") || j >= code.length) break;
      if (code[j] === "{") { j = sauterAccolades(code, j); continue; } // {...props}
      const debut = j;
      while (/[\w:$.-]/.test(code[j] ?? "")) j++;
      if (j === debut) { j++; continue; }
      const nom = code.slice(debut, j);
      let k = j;
      while (/\s/.test(code[k] ?? "")) k++;
      if (code[k] !== "=") { attributs.push({ nom, litteral: "true" }); continue; }
      k++;
      while (/\s/.test(code[k] ?? "")) k++;
      if (code[k] === '"' || code[k] === "'") {
        const fin = sauterChaine(code, k);
        attributs.push({ nom, litteral: code.slice(k + 1, fin - 1) });
        j = fin;
      } else if (code[k] === "{") {
        const fin = sauterAccolades(code, k);
        const expression = code.slice(k + 1, fin - 1);
        attributs.push({ nom, litteral: valeurLitterale(expression) });
        imbriquees.push(...analyserJsx(expression)); // iconLeft={<Icon />}
        j = fin;
      } else {
        attributs.push({ nom, litteral: undefined });
        j = k;
      }
    }
    balises.push({ composant, attributs }, ...imbriquees);
    i = j;
  }
  return balises;
}

// Lit un ou plusieurs fichiers de la sortie de lire-storybook.mjs.
// Format accepté : { titre, stories: [{ id, nom, argTypes: { prop: { options } }, initialArgs }] },
// ou une liste de ces objets. Rend une Map nom du composant -> { titre, props: Map prop -> Set des options (ou null) }.
export function chargerApi(chemins) {
  const composants = new Map();
  for (const chemin of chemins) {
    let donnees;
    try {
      donnees = JSON.parse(readFileSync(chemin, "utf8"));
    } catch (e) {
      throw new Error(`Fichier --api illisible : ${chemin} (${e.code ?? e.message})`);
    }
    const entrees = Array.isArray(donnees) ? donnees : [donnees];
    for (const entree of entrees) {
      if (!entree || typeof entree.titre !== "string" || !Array.isArray(entree.stories)) {
        throw new Error(`Fichier --api invalide : ${chemin}. Format attendu : { "titre": "Components/Button", "stories": [{ "id", "nom", "argTypes": { "prop": { "options": [] } }, "initialArgs": {} }] }`);
      }
      // Le nom du composant est le premier mot du dernier segment : « Components/Link 🚧 » donne Link.
      const dernier = entree.titre.split("/").pop().trim();
      const nom = dernier.match(/^[A-Za-z0-9_]+/)?.[0] ?? dernier;
      const existant = composants.get(nom) ?? { titre: entree.titre, props: new Map() };
      for (const story of entree.stories) {
        for (const [prop, def] of Object.entries(story.argTypes ?? {})) {
          const options = def?.options ?? def?.control?.options ?? null;
          const actuel = existant.props.get(prop);
          if (!Array.isArray(options)) {
            if (!existant.props.has(prop)) existant.props.set(prop, null);
          } else if (actuel) {
            options.forEach((o) => actuel.add(String(o)));
          } else {
            existant.props.set(prop, new Set(options.map(String)));
          }
        }
      }
      composants.set(nom, existant);
    }
  }
  return composants;
}

// Contrôle le JSX d'une réponse. `api` est la Map de chargerApi, ou null.
// Rend { statut: "ok" | "ko" | "non-verifie", problemes: [...], inventees: [...], invalides: [...], inconnus: [...] }.
// Un composant absent de l'API fait échouer le contrôle seulement s'il est un composant déclaré par la réponse
// (champ composant ou elements) : un enrobage comme Modal ou Icon, absent de l'API fournie, est signalé sans échec.
export function verifierCode(code, api, declares = []) {
  if (!api) return { statut: "non-verifie", problemes: [], inventees: [], invalides: [], inconnus: [] };
  const resultat = { statut: "ok", problemes: [], inventees: [], invalides: [], inconnus: [] };
  if (typeof code !== "string" || !code.trim()) {
    return { ...resultat, statut: "ko", problemes: ["aucun code dans la réponse"] };
  }
  const balises = analyserJsx(code);
  if (balises.length === 0) return { ...resultat, statut: "ko", problemes: ["aucune balise de composant dans le code"] };
  for (const { composant, attributs } of balises) {
    const def = api.get(composant.split(".")[0]);
    if (!def) {
      resultat.inconnus.push(composant);
      if (declares.includes(composant)) {
        resultat.statut = "ko";
        resultat.problemes.push(`composant inconnu de l'API fournie : ${composant}`);
      }
      continue;
    }
    for (const { nom, litteral } of attributs) {
      if (!def.props.has(nom)) {
        if (estAttributStandard(nom)) continue;
        resultat.inventees.push({ composant, prop: nom });
        resultat.statut = "ko";
        resultat.problemes.push(`prop inventée : ${composant} ${nom}`);
        continue;
      }
      const options = def.props.get(nom);
      if (options && litteral !== undefined && !options.has(litteral)) {
        resultat.invalides.push({ composant, prop: nom, valeur: litteral, options: [...options] });
        resultat.statut = "ko";
        resultat.problemes.push(`valeur hors options : ${composant} ${nom}="${litteral}" (options : ${[...options].join(", ")})`);
      }
    }
  }
  return resultat;
}
