// Environnement de l'IA testée : celui du processus, sans les variables que Claude Code pose pour ses propres sous-processus.
// Elles feraient croire à `claude -p` qu'il tourne dans une session ouverte. Les autres variables, dont l'authentification, restent.
export const VARIABLES_RETIREES = ["CLAUDECODE", "CLAUDE_CODE_ENTRYPOINT", "CLAUDE_EFFORT"];

export function environnementEnfant(env = process.env) {
  return Object.fromEntries(Object.entries(env).filter(([cle]) => !VARIABLES_RETIREES.includes(cle)));
}
