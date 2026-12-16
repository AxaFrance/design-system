#!/usr/bin/env node
// Compare un composant décrit par sa fiche (JSON issu de Figma) au composant rendu par le Storybook.
import fs from "node:fs";
import path from "node:path";
import { echec, lireOptions } from "./lib/cli.mjs";
import { chargerCorrespondance, cleContexte, contexteVariante, couvertureVariante, verifierNoms } from "./lib/correspondance.mjs";
import { lireEcartsConnus } from "./lib/ecarts.mjs";
import { calquesPresents, chargerFiche, lireFiltre, nomCalqueArbre, passeLeFiltre, resoudreStyles } from "./lib/fiche.mjs";
import { capturerElement, forcerEtat, mesurerCalque, racineDocument, remplacerLibelle } from "./lib/mesure.mjs";
import { lancerNavigateur } from "./lib/navigateur.mjs";
import { construireRapport } from "./lib/rapport.mjs";
import { ordreCles, slugVariante } from "./lib/slug.mjs";
import { SessionStorybook, STORYBOOK_DEFAUT } from "./lib/storybook.mjs";
import { chargerResolver, construireTokens, contexteTypographie, TOKENS_DEFAUT } from "./lib/tokens.mjs";
import { ajouterTailleRendue, comparerLigne, lignesAttendues } from "./lib/valeurs.mjs";

const opts = lireOptions({
  nom: "comparer.mjs",
  resume: "compare la fiche d'un composant (JSON de Figma) au rendu du Storybook : noms, couverture, valeurs et tokens, captures.",
  options: {
    fiche: { type: "string", requis: true, valeur: "dossier", description: "Dossier de la fiche, qui contient <nom>.json." },
    correspondance: { type: "string", requis: true, valeur: "fichier.json", description: "Fichier de correspondance entre Figma et le code." },
    sortie: { type: "string", requis: true, valeur: "dossier", description: "Dossier où écrire resultat.json, rapport.md et les captures." },
    storybook: { type: "string", valeur: "url", defaut: STORYBOOK_DEFAUT, description: "Adresse de base du Storybook." },
    tokens: { type: "string", valeur: "chemin|url", defaut: TOKENS_DEFAUT, description: "Fichier resolver des design tokens." },
    filtre: { type: "string", valeur: "cle=val,cle=val", description: "Ne contrôle que les variantes qui correspondent (val1|val2 pour une liste)." },
    "ecarts-connus": { type: "string", valeur: "fichier.json", description: "Écarts déjà signalés, rangés à part dans le rapport." },
    "sans-captures": { type: "boolean", description: "Ne prend pas de capture des variantes." },
    api: { type: "string", valeur: "fichier.json", description: "API lue par lire-plugin-copilot.mjs, qui complète les arguments de Storybook, souvent incomplets." },
  },
  exemple: 'node comparer.mjs --fiche ../../b2c/composants/button --correspondance button-corr.json --sortie ./sortie --filtre "hierarchy=primary"',
});

const t0 = Date.now();
let navigateur;
try {
  const fiche = chargerFiche(opts.fiche);
  const corr = chargerCorrespondance(opts.correspondance);
  const filtre = lireFiltre(opts.filtre);
  const { ecarts: connus, message: messageConnus } = lireEcartsConnus(opts["ecarts-connus"]);
  if (messageConnus) console.log(messageConnus);
  const resolver = await chargerResolver(opts.tokens);
  const jeuxTokens = new Map();
  const tokensPour = (ctx) => {
    if (!jeuxTokens.has(ctx)) jeuxTokens.set(ctx, construireTokens(resolver, ctx).tokens);
    return jeuxTokens.get(ctx);
  };
  const sortie = path.resolve(opts.sortie);
  const dirSb = path.join(sortie, "storybook");
  fs.mkdirSync(sortie, { recursive: true });
  if (!opts["sans-captures"]) fs.mkdirSync(dirSb, { recursive: true });

  navigateur = await lancerNavigateur();
  const session = new SessionStorybook(navigateur, opts.storybook, { echelle: 2 });
  await session.demarrer();

  const ordre = ordreCles(fiche);
  const variantes = fiche.variants.map((v) => ({ values: v.values, slug: slugVariante(v.values, ordre) }));
  const controlees = variantes.filter((v) => passeLeFiltre(v.values, filtre));

  // Noms : argTypes de chaque story citée.
  const stories = new Set([corr.story, ...(corr.regles || []).map((r) => r.story).filter(Boolean)]);
  const argTypesParStory = {};
  for (const s of stories) {
    await session.ouvrirStory(s);
    argTypesParStory[s] = session.argTypes;
  }
  if (opts.api) {
    // Les props du plugin Copilot complètent celles de Storybook, pour le composant de la story principale.
    const nomCode = corr.composant ?? fiche.meta?.name;
    const entree = [].concat(JSON.parse(fs.readFileSync(opts.api, "utf8"))).find((a) => a.titre === nomCode);
    if (!entree) console.warn(`--api : ${nomCode} est absent de ${opts.api}.`);
    else {
      const complement = Object.assign({}, ...entree.stories.map((st) => st.argTypes || {}));
      argTypesParStory[corr.story] = { ...complement, ...argTypesParStory[corr.story] };
    }
  }
  const noms = verifierNoms(fiche, corr, argTypesParStory);

  // Couverture : toutes les variantes de la fiche.
  const couverture = variantes.map((v) => ({ variante: v.slug, values: v.values, ...couvertureVariante(fiche, corr, v.values) }));
  const couvParSlug = new Map(couverture.map((c) => [c.variante, c]));

  // Valeurs, tokens et captures.
  const cache = new Map();
  const contextes = new Map();
  const resultatsVariantes = [];
  let nbCaptures = 0;

  async function rendre(ctx) {
    await session.ouvrirStory(ctx.story);
    await session.poserLargeur(ctx.largeur);
    await session.poserArgs(ctx.args);
    const racine = await session.racine();
    const rootSel = `${racine} ${corr.calques.root}`;
    // Libellé que la story modifie : le texte de Figma reprend sa place avant les mesures et la capture.
    if (corr.libelle) await remplacerLibelle(session.page, `${racine} ${corr.libelle.selecteur}`, corr.libelle.texte);
    const nodeId = await racineDocument(session);
    // L'état se force sur la racine, ou sur l'élément intérieur que `cibleEtat` désigne (l'input caché d'un Toggle, par exemple).
    const cibleSel = corr.cibleEtat ? `${racine} ${corr.cibleEtat}` : rootSel;
    if (ctx.etat && !(await forcerEtat(session, nodeId, cibleSel, ctx.etat))) {
      console.warn(`cibleEtat : le sélecteur « ${cibleSel} » ne trouve aucun élément, l'état ${ctx.etat} n'est pas forcé.`);
    }
    const mesures = {};
    for (const [calque, sel] of Object.entries(corr.calques)) {
      if (sel) mesures[calque] = await mesurerCalque(session, `${racine} ${sel}`, nodeId);
    }
    let image = null;
    if (!opts["sans-captures"] && mesures.root?.existe) {
      image = await capturerElement(session.page, rootSel);
    }
    if (ctx.etat) await forcerEtat(session, nodeId, cibleSel, null);
    return { mesures, image };
  }

  let fait = 0;
  for (const v of controlees) {
    fait++;
    if (fait % 10 === 0 || fait === controlees.length) process.stderr.write(`${fait}/${controlees.length} variantes\n`);
    const cov = couvParSlug.get(v.slug);
    if (cov.statut !== "couverte") {
      resultatsVariantes.push({ slug: v.slug, values: v.values, statut: cov.statut, contexte: null, lignes: [] });
      continue;
    }
    const ctx = contexteVariante(corr, v.values);
    const cle = cleContexte(ctx);
    if (!cache.has(cle)) cache.set(cle, await rendre(ctx));
    const rendu = cache.get(cle);
    if (!contextes.has(cle)) contextes.set(cle, { cle, story: ctx.story, args: ctx.args, largeur: ctx.largeur, etat: ctx.etat, variantes: 0 });
    contextes.get(cle).variantes++;
    if (rendu.image) {
      fs.writeFileSync(path.join(dirSb, `${v.slug}.png`), rendu.image);
      nbCaptures++;
    }

    const { calques, modes } = resoudreStyles(fiche, v.values);
    const presents = calquesPresents(fiche, v.values);
    const tokens = tokensPour(contexteTypographie(modes, ctx.largeur));
    const lignes = [];
    for (const [calque, style] of Object.entries(calques)) {
      const nomArbre = nomCalqueArbre(calque, presents);
      if (calque !== "root" && presents && !presents.has(nomArbre)) continue;
      const masque = presents?.get(nomArbre)?.masque === true;
      const directionGap = style.layout?.direction === "column" ? "column" : "row";
      let mesure = rendu.mesures[calque];
      if (!(calque in corr.calques)) mesure = null;
      else if (corr.calques[calque] === null) mesure = null;
      else if (mesure && !mesure.existe) mesure = { ...mesure, masque };
      for (const l of lignesAttendues(calque, style, tokens, { directionGap })) {
        const cmp = comparerLigne(l, mesure);
        if (cmp.statut === "non-controle" && !l.nonControle) {
          cmp.note = !(calque in corr.calques) ? "Calque absent du fichier de correspondance." : corr.calques[calque] === null ? "Calque sans équivalent dans le code." : cmp.note;
        }
        // Un écart de hauteur ou de largeur minimale : la taille réellement rendue aide à le lire.
        cmp.valeurCalculee = ajouterTailleRendue(cmp, l.propCss, mesure);
        lignes.push({
          variante: v.slug, calque, propriete: l.propriete, sous: l.sous, token: l.token, ...cmp,
        });
      }
    }
    // Écarts connus.
    for (const l of lignes) {
      if (l.statut === "ok" || l.statut === "non-controle") continue;
      const k = connus.find((c) => c.calque === l.calque && (c.propriete === l.propriete || c.propriete === l.sous)
        && Object.entries(c.variante ? lireFiltre(c.variante) : {}).every(([cl, vs]) => vs.includes(String(v.values[cl]))));
      if (k) {
        l.statutOrigine = l.statut;
        l.statut = "connu";
        l.raison = k.raison;
      }
    }
    resultatsVariantes.push({ slug: v.slug, values: v.values, statut: "controlee", contexte: cle, lignes });
  }
  await session.fermer();

  const resultat = {
    meta: {
      composant: fiche.meta?.name, versionFiche: fiche.meta?.version, codeVersion: fiche.meta?.codeVersion ?? null,
      storybook: opts.storybook, tokens: opts.tokens, filtre: opts.filtre || "", libelle: corr.libelle ?? null, captures: nbCaptures,
      dossierCaptures: "storybook/", duree: Math.round((Date.now() - t0) / 1000),
    },
    noms,
    couverture,
    contextes: [...contextes.values()],
    variantesControlees: controlees.length,
    variantes: resultatsVariantes,
  };
  fs.writeFileSync(path.join(sortie, "resultat.json"), `${JSON.stringify(resultat, null, 1)}\n`);
  fs.writeFileSync(path.join(sortie, "rapport.md"), construireRapport(resultat));
  console.log(`Rapport écrit dans ${path.join(sortie, "rapport.md")} (${resultat.meta.duree} s).`);
} catch (e) {
  echec(e.message);
} finally {
  await navigateur?.close();
}
