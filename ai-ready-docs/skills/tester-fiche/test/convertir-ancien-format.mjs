// Convertit les réponses du test du 2026-12-04 (clés q, variant, boutons) vers le format de réponse actuel.
// Utilisé seulement par les tests : noter.mjs ne lit que le nouveau format.
export function convertirReponse(ancienne) {
  return {
    id: ancienne.q,
    composant: ancienne.composant ?? null,
    props: ancienne.variant ? { variant: ancienne.variant } : {},
    affiche: ancienne.affiche,
    libelle: ancienne.libelle ?? null,
    elements: (ancienne.boutons ?? []).map((b) => ({
      composant: ancienne.composant ?? null,
      props: b.variant ? { variant: b.variant } : {},
      libelle: b.libelle ?? null,
    })),
    code: null,
    nonDocumente: null,
    explication: ancienne.explication ?? "",
  };
}

export function convertirTexte(texte) {
  const sansCloture = texte.trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  return JSON.stringify(JSON.parse(sansCloture).map(convertirReponse));
}
