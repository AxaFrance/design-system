#!/usr/bin/env node
// Lance les passages d'un test de fiche : consignes, une IA neutre par passage, réponses rangées par modèle, condition et passage.
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { environnementEnfant } from "./lib/environnement.mjs";
import { lireTest, RACINE_PAR_DEFAUT } from "./lib/fichier-test.mjs";
import { construireConsigne, lireGabarit } from "./lib/consigne.mjs";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const ALIAS_CLAUDE = { sonnet: "claude-sonnet-5-5", haiku: "claude-haiku-5-5" };
const SYSTEME_NEUTRE = "Tu es un assistant de développement.";
const DUREE_MAX_MS = 15 * 60 * 1000;

const AIDE = `Usage : node lancer.mjs --test tests/button.json --sortie <dossier> [options]

Construit les consignes (avec et sans fiche), puis lance chaque passage dans une IA qui ne voit que la consigne.
Écrit <sortie>/consignes/, <sortie>/reponses/<modele>-<condition>-<passage>.json, <sortie>/brut/ et <sortie>/journal.txt.

  --test        fichier de test (obligatoire)
  --sortie      dossier de sortie (obligatoire)
  --racine      dossier ai-ready-docs qui sert de base aux chemins des fiches (défaut : ${RACINE_PAR_DEFAUT})
  --passages    nombre de passages par modèle et condition (défaut : celui du fichier de test)
  --modeles     modèles séparés par des virgules (défaut : ceux du fichier de test). Avec claude : sonnet, haiku, ou un identifiant
  --conditions  avec, sans, ou avec,sans (défaut)
  --demandes    numéros des demandes à poser, séparés par des virgules (défaut : toutes)
  --executeur   claude (défaut), gh-models ou commande
  --commande    avec l'exécuteur "commande" : commande shell qui lit la consigne sur l'entrée standard et écrit la réponse sur la sortie
                standard, {modele} étant remplacé par le modèle. Exemple : --commande "mon-outil --model {modele}"
  --preparer    écrit seulement les consignes, pour les coller à la main dans une conversation neuve d'un autre outil
  --paralleles  nombre de passages en parallèle (défaut : 6)
  --verifier    contrôle seulement le fichier de test (--test) et affiche ses erreurs, sans rien lancer
  --aide        affiche cette aide

Exécuteur claude : \`claude -p\` sans réglages, outils, MCP ni skills, depuis un dossier vide hors de tout repo, pour qu'aucun CLAUDE.md n'entre dans le contexte.
Exécuteur gh-models : \`gh models run <modele>\`, avec des modèles comme openai/gpt-4.1. Installation : gh extension install github/gh-models
`;

const listeCsv = (v) => v.split(",").map((x) => x.trim()).filter(Boolean);
const slug = (modele) => modele.replace(/[\/\\\s:]+/g, "_");

// Lance une commande, lui envoie `entree` sur l'entrée standard, rend { code, stdout, stderr }.
function executer(commande, args, entree, cwd, env = process.env) {
  return new Promise((resolve, reject) => {
    const enfant = spawn(commande, args, { cwd, env, stdio: ["pipe", "pipe", "pipe"], timeout: DUREE_MAX_MS });
    let stdout = "", stderr = "";
    enfant.stdout.on("data", (d) => (stdout += d));
    enfant.stderr.on("data", (d) => (stderr += d));
    enfant.on("error", (e) => reject(e.code === "ENOENT" ? new Error(`Commande introuvable : ${commande}`) : e));
    enfant.on("close", (code, signal) => resolve({ code: signal ? `signal ${signal}` : code, stdout, stderr }));
    enfant.stdin.on("error", () => {});
    enfant.stdin.end(entree);
  });
}

function lancerClaude(modele, consigne, dossierVide) {
  const id = ALIAS_CLAUDE[modele] ?? modele;
  return executer("claude", [
    "-p", "--model", id, "--setting-sources", "", "--tools", "", "--strict-mcp-config", "--mcp-config", '{"mcpServers":{}}',
    "--disable-slash-commands", "--no-session-persistence", "--output-format", "json", "--system-prompt", SYSTEME_NEUTRE,
  ], consigne, dossierVide, environnementEnfant()).then((r) => {
    let d = null;
    try { d = JSON.parse(r.stdout); } catch { /* sortie illisible, traitée plus bas */ }
    if (!d || typeof d.result !== "string") return { ...r, erreur: `sortie de claude illisible (code ${r.code})` };
    const u = d.usage ?? {};
    const entree = ["input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"].reduce((s, k) => s + (u[k] ?? 0), 0);
    const sorties = Object.entries(d.modelUsage ?? {}).map(([k, v]) => `${k}:${v.outputTokens}`).join(" ");
    return { ...r, reponse: d.result, journal: `${sorties} tokens en entrée ${entree} tours ${d.num_turns} fin ${d.subtype}` };
  });
}

function lancerGhModels(modele, consigne, dossierVide) {
  return executer("gh", ["models", "run", modele], consigne, dossierVide).then((r) =>
    r.code === 0 && r.stdout.trim() ? { ...r, reponse: r.stdout, journal: "gh models" } : { ...r, erreur: `gh models run a échoué (code ${r.code}) : ${r.stderr.trim().split("\n").slice(-3).join(" ")}` });
}

function lancerCommande(gabarit) {
  return (modele, consigne, dossierVide) =>
    executer("sh", ["-c", gabarit.replaceAll("{modele}", modele)], consigne, dossierVide).then((r) =>
      r.code === 0 && r.stdout.trim() ? { ...r, reponse: r.stdout, journal: "commande" } : { ...r, erreur: `la commande a échoué (code ${r.code}) : ${r.stderr.trim().split("\n").slice(-3).join(" ")}` });
}

function verifierGhModels() {
  const r = spawnSync("gh", ["models", "--help"], { encoding: "utf8" });
  if (r.error || r.status !== 0) {
    throw new Error("L'exécuteur gh-models demande l'extension gh models. Installation : gh extension install github/gh-models (puis gh auth login si besoin).");
  }
}

async function pool(taches, n) {
  const file = [...taches];
  await Promise.all(Array.from({ length: Math.min(n, file.length) }, async () => {
    while (file.length) await file.shift()();
  }));
}

async function main() {
  const { values: v } = parseArgs({
    options: {
      test: { type: "string" }, sortie: { type: "string" }, racine: { type: "string" }, passages: { type: "string" }, modeles: { type: "string" },
      conditions: { type: "string" }, demandes: { type: "string" }, executeur: { type: "string" }, commande: { type: "string" },
      preparer: { type: "boolean" }, verifier: { type: "boolean" }, paralleles: { type: "string" }, aide: { type: "boolean" },
    },
  });
  if (v.aide) return console.log(AIDE);
  if (v.verifier) {
    if (!v.test) { console.error("Il manque --test.\n\n" + AIDE); process.exit(2); }
    const test = lireTest(v.test);
    return console.log(`Fichier de test valide : ${test.composant}, ${test.demandes.length} demande(s).`);
  }
  if (!v.test || !v.sortie) { console.error("Il manque --test ou --sortie.\n\n" + AIDE); process.exit(2); }

  const test = lireTest(v.test);
  const racine = path.resolve(v.racine ?? RACINE_PAR_DEFAUT);
  const conditions = v.conditions ? listeCsv(v.conditions) : ["avec", "sans"];
  const mauvaise = conditions.find((c) => !["avec", "sans"].includes(c));
  if (mauvaise || !conditions.length) throw new Error(`--conditions : « ${mauvaise ?? ""} » inconnue (attendu : avec, sans)`);
  let demandes = test.demandes;
  if (v.demandes) {
    const ids = listeCsv(v.demandes).map(Number);
    const inconnues = ids.filter((id) => !test.demandes.some((d) => d.id === id));
    if (inconnues.length) throw new Error(`--demandes : numéro(s) absent(s) du fichier de test : ${inconnues.join(", ")}`);
    demandes = test.demandes.filter((d) => ids.includes(d.id));
  }
  const passages = v.passages ? Number(v.passages) : test.passages;
  const modeles = v.modeles ? listeCsv(v.modeles) : test.modeles;
  const paralleles = v.paralleles ? Number(v.paralleles) : 6;
  if (![passages, paralleles].every((n) => Number.isInteger(n) && n >= 1)) throw new Error("--passages et --paralleles : un entier supérieur ou égal à 1 est attendu");
  const executeur = v.executeur ?? "claude";
  if (!["claude", "gh-models", "commande"].includes(executeur)) throw new Error(`--executeur : « ${executeur} » inconnu (attendu : claude, gh-models, commande)`);
  if (executeur === "commande" && !v.commande) throw new Error("L'exécuteur commande demande --commande \"…\"");

  const gabarit = lireGabarit(path.join(ICI, "consigne.md"));
  const consignes = Object.fromEntries(conditions.map((c) => [c, construireConsigne(gabarit, c, { test, demandes, racine })]));
  const sortie = path.resolve(v.sortie);
  mkdirSync(path.join(sortie, "consignes"), { recursive: true });
  for (const c of conditions) writeFileSync(path.join(sortie, "consignes", `consigne-${c}.txt`), consignes[c]);
  console.log(`Consignes écrites dans ${path.join(sortie, "consignes")}`);
  if (v.preparer) return;

  if (executeur === "gh-models") verifierGhModels();
  const lancer = { claude: lancerClaude, "gh-models": lancerGhModels, commande: lancerCommande(v.commande) }[executeur];
  mkdirSync(path.join(sortie, "reponses"), { recursive: true });
  mkdirSync(path.join(sortie, "brut"), { recursive: true });
  const journal = path.join(sortie, "journal.txt");

  const taches = [];
  for (const modele of modeles) for (const condition of conditions) for (let p = 1; p <= passages; p++) {
    taches.push(async () => {
      const nom = `${slug(modele)}-${condition}-${p}`;
      const dossierVide = mkdtempSync(path.join(os.tmpdir(), "tester-fiche-"));
      const debut = Date.now();
      let ligne;
      try {
        const r = await lancer(modele, consignes[condition], dossierVide);
        writeFileSync(path.join(sortie, "brut", `${nom}.out`), r.stdout ?? "");
        writeFileSync(path.join(sortie, "brut", `${nom}.err`), r.stderr ?? "");
        if (r.erreur) ligne = `${nom} ERREUR ${r.erreur}`;
        else {
          writeFileSync(path.join(sortie, "reponses", `${nom}.json`), r.reponse);
          ligne = `${nom} ${r.journal} durée ${Math.round((Date.now() - debut) / 1000)}s`;
        }
      } catch (e) {
        ligne = `${nom} ERREUR ${e.message}`;
      } finally {
        rmSync(dossierVide, { recursive: true, force: true });
      }
      appendFileSync(journal, ligne + "\n");
      console.log(ligne);
    });
  }
  await pool(taches, paralleles);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
