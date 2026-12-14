import test from "node:test";
import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { environnementEnfant } from "../lib/environnement.mjs";

const ICI = path.dirname(new URL(import.meta.url).pathname);
const LANCER = path.join(ICI, "../lancer.mjs");
const valide = () => ({
  composant: "Toggle", fiches: ["b2c/composants/switch/switch.md"], modeles: ["sonnet"], passages: 1,
  demandes: [{ id: 1, type: "choix", demande: "x", attendu: { composant: ["Toggle"] } }],
});
const ecrireTest = (contenu) => {
  const d = mkdtempSync(path.join(os.tmpdir(), "lancer-"));
  const f = path.join(d, "test.json");
  writeFileSync(f, JSON.stringify(contenu));
  return { d, f };
};

test("--verifier accepte un fichier valide et ne lance rien", () => {
  const { d, f } = ecrireTest(valide());
  const r = spawnSync("node", [LANCER, "--test", f, "--verifier"], { encoding: "utf8" });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Fichier de test valide : Toggle, 1 demande/);
  assert.deepEqual(readdirSync(d), ["test.json"]);
});

test("--verifier affiche les erreurs du fichier de test", () => {
  const t = valide();
  t.passages = 0;
  t.demandes[0].attendu = { codeInterdit: "label" };
  const { f } = ecrireTest(t);
  const r = spawnSync("node", [LANCER, "--test", f, "--verifier"], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Fichier de test invalide/);
  assert.match(r.stderr, /passages/);
  assert.match(r.stderr, /attendu\.codeInterdit/);
  assert.equal(spawnSync("node", [LANCER, "--verifier"], { encoding: "utf8" }).status, 2);
});

test("environnementEnfant retire les variables de Claude Code et garde les autres", () => {
  const env = environnementEnfant({ CLAUDECODE: "1", CLAUDE_CODE_ENTRYPOINT: "cli", CLAUDE_EFFORT: "high", ANTHROPIC_API_KEY: "k", PATH: "/bin", CLAUDE_CODE_OAUTH_TOKEN: "t" });
  assert.deepEqual(env, { ANTHROPIC_API_KEY: "k", PATH: "/bin", CLAUDE_CODE_OAUTH_TOKEN: "t" });
});

test("lancer.mjs lance claude -p sans CLAUDECODE, CLAUDE_CODE_ENTRYPOINT ni CLAUDE_EFFORT", () => {
  const bin = mkdtempSync(path.join(os.tmpdir(), "faux-claude-"));
  const faux = path.join(bin, "claude");
  writeFileSync(faux, `#!/usr/bin/env node
const e = process.env;
process.stdin.resume();
process.stdin.on("end", () => console.log(JSON.stringify({ result: [e.CLAUDECODE, e.CLAUDE_CODE_ENTRYPOINT, e.CLAUDE_EFFORT, e.ANTHROPIC_API_KEY].map(String).join(","), usage: {}, num_turns: 1, subtype: "success" })));
`);
  chmodSync(faux, 0o755);
  const { d, f } = ecrireTest(valide());
  mkdirSync(path.join(d, "ai-ready-docs/b2c/composants/switch"), { recursive: true });
  const racine = path.join(d, "ai-ready-docs");
  writeFileSync(path.join(racine, "b2c/composants/switch/switch.md"), "# Switch\n");
  const sortie = path.join(d, "sortie");
  const r = spawnSync("node", [LANCER, "--test", f, "--sortie", sortie, "--racine", racine, "--conditions", "avec"], {
    encoding: "utf8",
    env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, CLAUDECODE: "1", CLAUDE_CODE_ENTRYPOINT: "cli", CLAUDE_EFFORT: "high", ANTHROPIC_API_KEY: "cle-d-essai" },
  });
  assert.equal(r.status, 0, r.stderr);
  const reponse = readFileSync(path.join(sortie, "reponses/sonnet-avec-1.json"), "utf8");
  assert.equal(reponse, "undefined,undefined,undefined,cle-d-essai");
});
