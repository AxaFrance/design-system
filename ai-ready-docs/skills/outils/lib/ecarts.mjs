// Lecture du fichier des écarts connus : un fichier absent veut dire « aucun écart connu ».
import fs from "node:fs";

// Retourne { ecarts, message } ; message est vide quand le fichier existe.
export function lireEcartsConnus(fichier) {
  if (!fichier) return { ecarts: [], message: "" };
  if (!fs.existsSync(fichier)) return { ecarts: [], message: `Aucun écart connu pour ce composant (fichier absent) : ${fichier}.` };
  try {
    return { ecarts: JSON.parse(fs.readFileSync(fichier, "utf8")), message: "" };
  } catch (e) {
    throw new Error(`Le fichier d'écarts connus n'est pas du JSON valide (${fichier}) : ${e.message}`);
  }
}
