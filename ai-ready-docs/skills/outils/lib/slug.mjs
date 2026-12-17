// Nom de fichier d'une variante : les valeurs `cle=valeur` dans l'ordre des propriétés de la fiche, jointes par une virgule.

export function nettoyerNom(texte) {
  return String(texte).replace(/[^A-Za-z0-9=,._-]+/g, "_");
}

// ordre : liste des clés connues, dans l'ordre voulu. Les clés absentes de la liste suivent, dans l'ordre de `valeurs`.
export function slugVariante(valeurs, ordre = []) {
  const cles = [...ordre.filter((c) => c in valeurs), ...Object.keys(valeurs).filter((c) => !ordre.includes(c))];
  return cles.map((c) => nettoyerNom(`${c}=${valeurs[c]}`)).join(",");
}

// Ordre des clés d'une fiche : api.props, puis les clés des variantes qui n'y figurent pas (breakpoint…).
export function ordreCles(fiche) {
  const ordre = Object.keys(fiche.api?.props || {});
  for (const v of fiche.variants || []) {
    for (const c of Object.keys(v.values)) if (!ordre.includes(c)) ordre.push(c);
  }
  return ordre;
}
