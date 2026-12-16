// Lecture des options de ligne de commande, avec une aide lisible par un designer (--aide).
import { parseArgs } from "node:util";

// def : { nom, resume, options: { cle: { type: "string"|"boolean", requis, defaut, description, valeur } }, exemple }
export function construireAide(def) {
  const lignes = [`${def.nom} : ${def.resume}`, "", "Options :"];
  for (const [cle, o] of Object.entries(def.options)) {
    const marque = o.type === "boolean" ? `--${cle}` : `--${cle} <${o.valeur || "valeur"}>`;
    const requis = o.requis ? " (obligatoire)" : o.defaut !== undefined ? ` (défaut : ${o.defaut})` : "";
    lignes.push(`  ${marque.padEnd(34)} ${o.description}${requis}`);
  }
  lignes.push(`  ${"--aide".padEnd(34)} Affiche cette aide.`);
  if (def.exemple) lignes.push("", "Exemple :", `  ${def.exemple}`);
  return lignes.join("\n");
}

export function lireOptions(def, argv = process.argv.slice(2)) {
  const aide = construireAide(def);
  if (argv.includes("--aide") || argv.includes("-h")) {
    console.log(aide);
    process.exit(0);
  }
  const options = {};
  for (const [cle, o] of Object.entries(def.options)) options[cle] = { type: o.type };
  let valeurs;
  try {
    valeurs = parseArgs({ args: argv, options, allowPositionals: false }).values;
  } catch (e) {
    console.error(`Erreur : ${e.message}\n\n${aide}`);
    process.exit(2);
  }
  for (const [cle, o] of Object.entries(def.options)) {
    if (valeurs[cle] === undefined && o.defaut !== undefined) valeurs[cle] = o.defaut;
    if (o.requis && valeurs[cle] === undefined) {
      console.error(`Erreur : l'option --${cle} est obligatoire.\n\n${aide}`);
      process.exit(2);
    }
  }
  return valeurs;
}

export function echec(message, code = 1) {
  console.error(`Erreur : ${message}`);
  process.exit(code);
}
