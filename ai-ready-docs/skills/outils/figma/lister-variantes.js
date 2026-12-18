// À coller tel quel dans figma_execute, dans le fichier de la librairie, après avoir remplacé FIGMA_KEY
// par meta.figmaKey du JSON de la fiche. Lecture seule : le script ne modifie rien.
// Il rend { fichier, ensemble, variantes: [{ id, name }] }, à enregistrer tel quel dans un fichier JSON
// pour capturer-figma.mjs --variantes.
// FILTRE limite la liste aux variantes dont le nom contient toutes ces valeurs, par exemple
// { hierarchy: "primary", size: "large" }. Vide, le script rend toutes les variantes.
const FIGMA_KEY = "FIGMA_KEY";
const FILTRE = {};
await figma.loadAllPagesAsync();
const ensemble = figma.root.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] })
  .find((n) => n.key === FIGMA_KEY);
if (!ensemble) return { erreur: `Aucun composant de clé ${FIGMA_KEY} dans le fichier ${figma.root.name}.` };
// Le nom d'une variante : « state=default, hierarchy=primary, … ».
const lireNom = (nom) => Object.fromEntries(nom.split(",").map((m) => [m.slice(0, m.indexOf("=")).trim(), m.slice(m.indexOf("=") + 1).trim()]));
const passeLeFiltre = (nom) => {
  const valeurs = lireNom(nom);
  return Object.entries(FILTRE).every(([cle, val]) => valeurs[cle] === String(val));
};
const variantes = ensemble.type === "COMPONENT_SET"
  ? ensemble.children.filter((c) => c.type === "COMPONENT" && passeLeFiltre(c.name)).map((c) => ({ id: c.id, name: c.name }))
  : [{ id: ensemble.id, name: "" }];
return { fichier: figma.root.name, ensemble: { id: ensemble.id, name: ensemble.name }, variantes };
