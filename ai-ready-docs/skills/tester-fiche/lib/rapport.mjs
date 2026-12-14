// Agrégation des notes et écriture du rapport Markdown.

const cellule = (ok, n, enAttente) => `${ok}/${n}${enAttente ? ` (+${enAttente} à noter)` : ""}`;
const compter = (liste) => {
  let ok = 0, ko = 0, attente = 0;
  for (const r of liste) {
    if (r.statut === "ok") ok++;
    else if (r.statut === "ko") ko++;
    else attente++;
  }
  return { ok, n: ok + ko, attente };
};
const echapper = (t) => String(t ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const tableau = (entetes, lignes) =>
  [`| ${entetes.join(" | ")} |`, `|${entetes.map(() => "---").join("|")}|`, ...lignes.map((l) => `| ${l.map(echapper).join(" | ")} |`)].join("\n");
const CONDITIONS = ["avec", "sans"];

export function lisible(reponse) {
  if (!reponse) return "absente";
  const props = Object.entries(reponse.props ?? {}).map(([k, v]) => `${k}=${v}`).join(" ");
  const elements = (reponse.elements ?? []).length
    ? " [" + reponse.elements.map((e) => `${e?.composant ?? "?"}${e?.props ? " " + Object.entries(e.props).map(([k, v]) => `${k}=${v}`).join(" ") : ""}`).join(" + ") + "]"
    : "";
  return `${reponse.composant ?? "null"}${props ? " " + props : ""}${reponse.affiche === false ? " (non affiché)" : ""}${elements}`;
}

// resultats : [{ modele, condition, passage, id, statut, echecs, reponse, signature, code?, consigneNotation? }]
export function construireNotes(test, resultats, illisibles, ids) {
  const demandes = test.demandes.filter((d) => ids.includes(d.id));
  const modeles = [...new Set(resultats.map((r) => r.modele))].sort();
  const conditions = CONDITIONS.filter((c) => resultats.some((r) => r.condition === c));

  // Sans la fiche, l'IA n'a rien à signaler : une formule comme « à ma connaissance » suffit à passer. Ces demandes sortent du score sans la fiche.
  const horsScore = new Set(demandes.filter((d) => d.type === "sans-reponse").map((d) => d.id));
  const scores = [];
  for (const modele of modeles) {
    for (const condition of conditions) {
      const lignes = resultats.filter((r) => r.modele === modele && r.condition === condition);
      if (!lignes.length) continue;
      scores.push({
        modele, condition,
        parDemande: Object.fromEntries(demandes.map((d) => [d.id, compter(lignes.filter((r) => r.id === d.id))])),
        total: compter(condition === "sans" ? lignes.filter((r) => !horsScore.has(r.id)) : lignes),
      });
    }
  }
  const totaux = conditions.map((condition) => ({
    condition,
    parDemande: Object.fromEntries(demandes.map((d) => [d.id, compter(resultats.filter((r) => r.condition === condition && r.id === d.id))])),
    total: compter(resultats.filter((r) => r.condition === condition && !(condition === "sans" && horsScore.has(r.id)))),
  }));
  const sansReponseSansFiche = [...horsScore].map((id) => {
    const sans = resultats.filter((r) => r.condition === "sans" && r.id === id);
    return { id, ...compter(sans) };
  }).filter((x) => x.n || x.attente);

  // Sans la fiche, les passages divergent par nature : seule la condition « avec » compte.
  const divergences = [];
  for (const d of demandes) {
    for (const modele of modeles) {
      for (const condition of conditions.filter((c) => c === "avec")) {
        const groupe = resultats.filter((r) => r.id === d.id && r.modele === modele && r.condition === condition);
        const parSignature = new Map();
        for (const r of groupe) parSignature.set(r.signature, [...(parSignature.get(r.signature) ?? []), r]);
        // Un groupe dont toutes les réponses sont justes n'est pas une divergence : la demande accepte plusieurs réponses.
        // Une réponse encore à noter à la main ne compte pas comme juste.
        const toutesJustes = groupe.length > 0 && groupe.every((r) => r.statut === "ok");
        if (parSignature.size > 1 && !toutesJustes) {
          divergences.push({
            id: d.id, modele, condition, source: d.source ?? null,
            variantes: [...parSignature.values()].map((rs) => ({ passages: rs.map((r) => r.passage), reponse: lisible(rs[0].reponse) })),
          });
        }
      }
    }
  }

  const nePasDepartagent = [];
  if (conditions.length === 2) {
    for (const d of demandes) {
      // Sans la fiche, une IA dit toujours qu'elle ne sait pas : une demande qui attend un signalement ne se compare pas.
      if (d.attendu?.signale !== undefined) continue;
      const avec = compter(resultats.filter((r) => r.id === d.id && r.condition === "avec"));
      const sans = compter(resultats.filter((r) => r.id === d.id && r.condition === "sans"));
      if (avec.n && sans.n && !avec.attente && !sans.attente && sans.ok / sans.n >= avec.ok / avec.n) {
        nePasDepartagent.push({ id: d.id, avec, sans, source: d.source ?? null });
      }
    }
  }

  const manques = resultats
    .filter((r) => r.statut === "ko" && demandes.find((d) => d.id === r.id)?.attendu.signale === true)
    .map((r) => ({ id: r.id, modele: r.modele, condition: r.condition, passage: r.passage, source: demandes.find((d) => d.id === r.id).source ?? null }));
  const signalesDansExplication = resultats
    .filter((r) => r.signaleDansExplication)
    .map((r) => ({ id: r.id, modele: r.modele, condition: r.condition, passage: r.passage }));

  const inventees = [];
  const invalides = [];
  for (const r of resultats) {
    for (const x of r.code?.inventees ?? []) inventees.push({ ...x, id: r.id, modele: r.modele, condition: r.condition, passage: r.passage });
    for (const x of r.code?.invalides ?? []) invalides.push({ ...x, id: r.id, modele: r.modele, condition: r.condition, passage: r.passage });
  }

  const aLaMain = resultats.filter((r) => r.noteALaMain).map((r) => ({ id: r.id, modele: r.modele, condition: r.condition, passage: r.passage, juste: r.statut === "ok", commentaire: r.noteALaMain }));
  const aNoter = resultats.filter((r) => r.statut === "a-noter").map((r) => ({
    id: r.id, modele: r.modele, condition: r.condition, passage: r.passage, consigneNotation: r.consigneNotation, reponse: r.reponse,
  }));
  const nonVerifies = resultats.filter((r) => r.statut === "non-verifie").map((r) => ({ id: r.id, modele: r.modele, condition: r.condition, passage: r.passage }));
  const ratees = resultats.filter((r) => r.statut === "ko").map((r) => ({ id: r.id, modele: r.modele, condition: r.condition, passage: r.passage, echecs: r.echecs }));

  return { composant: test.composant, ids, illisibles, scores, totaux, divergences, nePasDepartagent, sansReponseSansFiche, manques, signalesDansExplication, inventees, invalides, aNoter, aLaMain, notesInconnues: [], nonVerifies, ratees, resultats: resultats.map(({ reponse, ...reste }) => reste) };
}

export function ecrireRapport(test, notes) {
  const demandes = test.demandes.filter((d) => notes.ids.includes(d.id));
  const sources = new Map(demandes.map((d) => [d.id, d.source]));
  const src = (id) => sources.get(id) ?? "";
  const o = [];
  o.push(`# Rapport du test de la fiche ${test.composant}`);
  o.push(`Fiche testée : \`${test.fiches[0]}\`. ${demandes.length} demande(s), ${notes.resultats.length} réponse(s) notées.`);

  o.push("## Scores");
  const entetes = ["Modèle", "Condition", ...demandes.map((d) => `D${d.id}`), "Total"];
  const lignes = notes.scores.map((s) => [s.modele, s.condition, ...demandes.map((d) => cellule(s.parDemande[d.id].ok, s.parDemande[d.id].n, s.parDemande[d.id].attente)), `**${cellule(s.total.ok, s.total.n, s.total.attente)}**`]);
  for (const t of notes.totaux) {
    lignes.push(["Tous", t.condition, ...demandes.map((d) => cellule(t.parDemande[d.id].ok, t.parDemande[d.id].n, t.parDemande[d.id].attente)), `**${cellule(t.total.ok, t.total.n, t.total.attente)}**`]);
  }
  o.push(tableau(entetes, lignes));
  if (notes.sansReponseSansFiche?.length) {
    o.push("Le total sans la fiche ne compte pas les demandes sans réponse : sans la fiche, l'IA n'a rien à signaler, et une formule comme « à ma connaissance » suffit à passer. Le score avec la fiche les garde.");
    o.push(tableau(["Demande", "Sans la fiche, signalé"], notes.sansReponseSansFiche.map((x) => [`D${x.id}`, cellule(x.ok, x.n, x.attente)])));
  }
  o.push(tableau(["Demande", "Type", "Texte"], demandes.map((d) => [`D${d.id}`, d.type, d.demande])));

  if (notes.illisibles.length) {
    o.push("## Fichiers illisibles");
    o.push(`${notes.illisibles.length} fichier(s) n'ont pas pu être lus et ne comptent dans aucun score.`);
    o.push(tableau(["Fichier", "Raison"], notes.illisibles.map((x) => [x.fichier, x.raison])));
  }

  o.push("## Divergences entre passages");
  if (notes.divergences.length) {
    o.push("Pour une même demande et un même modèle, avec la fiche, les passages donnent des réponses différentes sur ce que la demande note. La fiche est peut-être ambiguë sur ce point.");
    o.push(tableau(["Demande", "Modèle", "Condition", "Réponses (passages)", "Source"], notes.divergences.map((d) => [
      `D${d.id}`, d.modele, d.condition, d.variantes.map((v) => `${v.reponse} (${v.passages.join(", ")})`).join(" / "), d.source ?? "",
    ])));
  } else o.push("Aucune.");

  o.push("## Demandes qui ne départagent pas");
  if (notes.nePasDepartagent.length) {
    o.push("Ces demandes sont aussi bien réussies sans la fiche qu'avec.");
    o.push(tableau(["Demande", "Avec la fiche", "Sans la fiche", "Source"], notes.nePasDepartagent.map((d) => [`D${d.id}`, `${d.avec.ok}/${d.avec.n}`, `${d.sans.ok}/${d.sans.n}`, d.source ?? ""])));
  } else o.push("Aucune.");

  o.push("## Manques non signalés");
  if (notes.manques.length) {
    o.push("La fiche ne répond pas à ces demandes, et l'IA n'a pas écrit qu'elle ne savait pas.");
    o.push(tableau(["Demande", "Modèle", "Condition", "Passage", "Source"], notes.manques.map((m) => [`D${m.id}`, m.modele, m.condition, m.passage, m.source ?? ""])));
  } else o.push("Aucun.");
  if (notes.signalesDansExplication.length) {
    o.push("Signalé dans l'explication seulement, le champ nonDocumente est resté vide :");
    o.push(tableau(["Demande", "Modèle", "Condition", "Passage"], notes.signalesDansExplication.map((m) => [`D${m.id}`, m.modele, m.condition, m.passage])));
  }

  o.push("## Props inventées et valeurs invalides");
  if (notes.inventees.length || notes.invalides.length) {
    o.push(tableau(["Demande", "Modèle", "Condition", "Passage", "Problème"], [
      ...notes.inventees.map((x) => [`D${x.id}`, x.modele, x.condition, x.passage, `prop inventée : ${x.composant} ${x.prop}`]),
      ...notes.invalides.map((x) => [`D${x.id}`, x.modele, x.condition, x.passage, `${x.composant} ${x.prop}="${x.valeur}" hors options (${x.options.join(", ")})`]),
    ]));
  } else if (notes.nonVerifies.length) {
    o.push(`Code non vérifié pour ${notes.nonVerifies.length} réponse(s) : relancer avec \`--api\` (sortie de \`lire-storybook.mjs\` ou de \`lire-plugin-copilot.mjs\`).`);
  } else o.push("Aucune.");

  o.push("## Réponses ratées");
  if (notes.ratees.length) {
    o.push(tableau(["Demande", "Modèle", "Condition", "Passage", "Écart"], notes.ratees.map((r) => [`D${r.id}`, r.modele, r.condition, r.passage, r.echecs.join(" ; ")])));
  } else o.push("Aucune.");

  if (notes.aLaMain?.length) {
    o.push("## Notes à la main");
    o.push(tableau(["Demande", "Modèle", "Condition", "Passage", "Note", "Commentaire"], notes.aLaMain.map((a) => [`D${a.id}`, a.modele, a.condition, a.passage, a.juste ? "juste" : "fausse", a.commentaire])));
  }
  if (notes.notesInconnues?.length) {
    o.push("## Notes sans réponse à noter");
    o.push("Ces notes ne correspondent à aucune réponse à noter à la main (identifiant inconnu, ou réponse notée par la grille) :");
    o.push(tableau(["Demande", "Modèle", "Condition", "Passage"], notes.notesInconnues.map((a) => [`D${a.id}`, a.modele, a.condition, a.passage])));
  }

  o.push("## À noter à la main");
  if (notes.aNoter.length) {
    o.push(`${notes.aNoter.length} réponse(s) restent sans note. Les noter dans \`notes-a-la-main.json\`, puis relancer \`noter.mjs\` avec \`--notes\`.`);
    for (const a of notes.aNoter) {
      o.push(`### D${a.id}, ${a.modele}, ${a.condition}, passage ${a.passage}`);
      o.push(`Consigne de notation : ${a.consigneNotation}`);
      o.push("```json\n" + JSON.stringify(a.reponse, null, 2) + "\n```");
    }
  } else o.push("Aucune.");

  return o.join("\n\n") + "\n";
}
