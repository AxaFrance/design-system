import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { avertissementsSansProps, lireReferences } from "../lire-plugin-copilot.mjs";

const PAGE = `## Button

### Props

\`\`\`tsx
type ButtonProps = {
  variant?: "primary" | "secondary";
  loading?: boolean;
};
\`\`\`

## Toggle

### Props

\`\`\`tsx
type ToggleProps = Omit<InputHTMLAttributes<HTMLInputElement>, "style" | "type">;
\`\`\`
`;

test("plugin Copilot : un composant sans prop lue donne un avertissement avec le fichier de sa page", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "plugin-"));
  fs.writeFileSync(path.join(dir, "15-visuals.md"), PAGE);
  const api = lireReferences(dir);
  assert.deepEqual(api.map((a) => a.titre), ["Button", "Toggle"]);
  assert.deepEqual(api[0].stories[0].argTypes.variant.options, ["primary", "secondary"]);
  const avertissements = avertissementsSansProps(api);
  assert.equal(avertissements.length, 1);
  assert.match(avertissements[0], /Toggle/);
  assert.match(avertissements[0], /15-visuals\.md/);
});
