// Lecture robuste d'une réponse d'IA : on retire les clôtures ```json et on prend du premier « [ » au dernier « ] ».
export function lireReponses(texte) {
  if (typeof texte !== "string" || !texte.trim()) throw new Error("fichier vide");
  const debut = texte.indexOf("[");
  const fin = texte.lastIndexOf("]");
  if (debut === -1 || fin <= debut) throw new Error("aucun tableau JSON trouvé");
  let tableau;
  try {
    tableau = JSON.parse(texte.slice(debut, fin + 1));
  } catch (e) {
    throw new Error(`JSON illisible (${e.message})`);
  }
  if (!Array.isArray(tableau)) throw new Error("le JSON n'est pas un tableau");
  const objets = tableau.filter((x) => x && typeof x === "object" && !Array.isArray(x));
  if (objets.length === 0) throw new Error("le tableau ne contient aucune réponse");
  return objets;
}

// <modele>-<condition>-<passage>.json, le modèle pouvant contenir des tirets.
export function lireNomDeFichier(nom) {
  const m = nom.match(/^(.+)-(avec|sans)-(\d+)\.json$/);
  return m ? { modele: m[1], condition: m[2], passage: Number(m[3]) } : null;
}
