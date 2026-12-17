import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ici = path.dirname(fileURLToPath(import.meta.url));
export const fixture = (nom) => path.join(ici, "fixtures", nom);
export const json = (nom) => JSON.parse(fs.readFileSync(fixture(nom), "utf8"));
