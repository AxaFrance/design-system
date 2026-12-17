// Client minimal de l'API REST de Figma, et rangement des images exportées par le bridge.
import fs from "node:fs";
import path from "node:path";
import { slugVariante } from "./slug.mjs";

const BASE = "https://api.figma.com/v1";

// « state=default, disabled=false » -> { state: "default", disabled: "false" }
export function lireNomVariante(nom) {
  const valeurs = {};
  for (const morceau of String(nom).split(",")) {
    const i = morceau.indexOf("=");
    if (i < 1) continue;
    valeurs[morceau.slice(0, i).trim()] = morceau.slice(i + 1).trim();
  }
  return valeurs;
}

// Range les images exportées par le bridge sous le nom de chaque variante voulue.
// `variantes` : [{ id, name }] ; `voulues` : Map slug -> valeurs ; les images s'appellent <id>@2x.png, avec un tiret à la place des deux-points.
// Retourne { fait, absentes } : `absentes` ne liste que les variantes voulues (celles du filtre) qui n'ont pas d'image.
export function rangerImagesBridge({ variantes, ordre, voulues, brut, dossier }) {
  const parSlug = new Map(variantes.map((v) => [slugVariante(lireNomVariante(v.name), ordre), v]));
  let fait = 0;
  const absentes = [];
  for (const slug of voulues.keys()) {
    const v = parSlug.get(slug);
    const base = v ? String(v.id).replace(/:/g, "-") : null;
    const source = base && [`${base}@2x.png`, `${base}.png`].map((f) => path.join(brut, f)).find((f) => fs.existsSync(f));
    if (!source) { absentes.push(v?.name ?? slug); continue; }
    fs.copyFileSync(source, path.join(dossier, `${slug}.png`));
    fait++;
  }
  return { fait, absentes };
}

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

export class FigmaApi {
  constructor(jeton) {
    this.jeton = jeton;
  }

  // GET avec gestion du 429 (on attend Retry-After) et de quelques erreurs passagères.
  async get(url, essais = 6) {
    for (let i = 0; i < essais; i++) {
      const rep = await fetch(url, { headers: { "X-Figma-Token": this.jeton } });
      if (rep.status === 429) {
        const attente = Math.min(Number(rep.headers.get("retry-after")) || 10, 120);
        console.warn(`Figma limite le débit (429) : attente de ${attente} s.`);
        await attendre(attente * 1000);
        continue;
      }
      if (rep.status >= 500 && i < essais - 1) {
        await attendre(2000 * (i + 1));
        continue;
      }
      if (rep.status === 403 || rep.status === 401) throw new Error(`Figma refuse l'accès (HTTP ${rep.status}). Le jeton FIGMA_ACCESS_TOKEN est-il valide, et a-t-il accès au fichier de la librairie ?`);
      return rep;
    }
    throw new Error(`Figma ne répond pas après ${essais} essais : ${url.replace(/\?.*/, "")}`);
  }

  async json(url) {
    const rep = await this.get(url);
    if (!rep.ok) throw new Error(`Figma répond HTTP ${rep.status} pour ${url.replace(/\?.*/, "")}.`);
    return rep.json();
  }

  async trouverEnsemble(cle) {
    for (const type of ["component_sets", "components"]) {
      const rep = await this.get(`${BASE}/${type}/${cle}`);
      if (rep.status === 404) continue;
      if (!rep.ok) throw new Error(`Figma répond HTTP ${rep.status} pour ${type}/${cle}.`);
      const { meta } = await rep.json();
      if (meta?.file_key && meta?.node_id) return { fileKey: meta.file_key, nodeId: meta.node_id };
    }
    throw new Error(`Aucun composant ne porte la clé ${cle} dans Figma (meta.figmaKey). Le composant est-il publié dans la librairie ?`);
  }

  async variantes(fileKey, nodeId) {
    const res = await this.json(`${BASE}/files/${fileKey}/nodes?ids=${encodeURIComponent(nodeId)}&depth=1`);
    const noeud = res.nodes?.[nodeId]?.document;
    if (!noeud) throw new Error(`Le nœud ${nodeId} est introuvable dans le fichier ${fileKey}.`);
    return noeud.children?.length ? noeud.children : [noeud];
  }

  async images(fileKey, ids) {
    const res = await this.json(`${BASE}/images/${fileKey}?ids=${ids.map(encodeURIComponent).join(",")}&format=png&scale=2`);
    if (res.err) throw new Error(`Export refusé par Figma : ${res.err}`);
    return res.images || {};
  }

  async telecharger(url) {
    for (let i = 0; i < 4; i++) {
      const rep = await fetch(url);
      if (rep.ok) return Buffer.from(await rep.arrayBuffer());
      if (rep.status === 429) await attendre((Number(rep.headers.get("retry-after")) || 5) * 1000);
      else await attendre(1000 * (i + 1));
    }
    throw new Error(`Téléchargement impossible : ${url.slice(0, 80)}…`);
  }
}
