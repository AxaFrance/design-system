#!/usr/bin/env node
// Local server for the batch export: scripts/export-batch.bridge.js, pasted into a
// figma_execute, reads here the code of the plugin (dist/code.js) and its settings, has its
// GitHub reads relayed (the bridge only reaches localhost), and sends back each JSON, written
// to disk. The JSON comes out of the plugin code itself, so it is the one the plugin would give.
//
// Usage: node scripts/batch-server.mjs --out <folder> [--file "DS IA ready"]
//          [--pages Actions,Forms | --ids 12:34,56:78] [--docs <folder>] [--keep-version] [--port 9232]
//   --out           folder where a JSON goes when --docs gives it no place
//   --file          name of the Figma file expected: the script refuses another one
//   --pages         pages whose components are all exported (the default: --ids)
//   --ids           ids of the component sets or components to export
//   --docs          folder of the sheets: a JSON replaces the file of the same name found there,
//                   or goes into the folder named after it
//   --keep-version  keeps the version of the last export, as the answer « non » in the plugin
//   --port          port of the server, among those the bridge may call (9223 to 9232)
// Run npm run build first: the server serves dist/code.js as it is.

import { createServer } from "node:http";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const CODE = join(here, "..", "dist", "code.js");
// The only reads relayed: those of the plugin, on the Canopée repo.
const RELAYED = [
  "https://api.github.com/repos/AxaFrance/design-system/",
  "https://raw.githubusercontent.com/AxaFrance/design-system/",
];
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

// The files of the given name under a folder, node_modules aside.
const findFiles = (folder, name) => {
  const found = [];
  const walk = (d) => {
    for (const entry of readdirSync(d)) {
      if (entry === "node_modules" || entry.startsWith(".")) continue;
      const p = join(d, entry);
      if (statSync(p).isDirectory()) walk(p);
      else if (entry === name) found.push(p);
    }
  };
  walk(folder);
  return found;
};

// Where a JSON goes: the file of the same name in the sheets, the folder named after it, or --out.
const placeOf = (options, file) => {
  if (options.docs) {
    const same = findFiles(options.docs, file);
    if (same.length === 1) return { path: same[0], placed: true };
    if (same.length > 1)
      return {
        path: join(options.out, file),
        placed: false,
        note: "plusieurs fichiers " + file + " dans " + options.docs,
      };
    const folder = join(options.docs, file.replace(/\.json$/, ""));
    if (existsSync(folder) && statSync(folder).isDirectory())
      return { path: join(folder, file), placed: true };
  }
  return { path: join(options.out, file), placed: false };
};

const readBody = (req) =>
  new Promise((ok, fail) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => ok(Buffer.concat(chunks).toString("utf8")));
    req.on("error", fail);
  });

// options: { out, file, pages, ids, docs, keepVersion, port, code, fetch, log }
// fetch: the one that reaches GitHub (the tests give a fake one). Returns { port, results, close }.
export async function startBatchServer(options) {
  const o = {
    pages: [],
    ids: [],
    keepVersion: false,
    port: 9232,
    code: CODE,
    fetch: globalThis.fetch,
    log: (line) => console.log(line),
  };
  // an option left undefined keeps its default value
  for (const [k, v] of Object.entries(options || {}))
    if (v !== undefined) o[k] = v;
  if (!o.out) throw new Error("--out manque : le dossier des JSON.");
  if (!o.pages.length && !o.ids.length)
    throw new Error("--pages ou --ids manque : les composants à exporter.");
  if (!existsSync(o.code))
    throw new Error(o.code + " n'existe pas : lancer npm run build.");
  mkdirSync(o.out, { recursive: true });
  const results = [];
  const done = new Set();

  const server = createServer(async (req, res) => {
    const send = (status, body, type = "application/json") => {
      res.writeHead(status, { ...CORS, "Content-Type": type });
      res.end(typeof body === "string" ? body : JSON.stringify(body));
    };
    try {
      const url = new URL(req.url, "http://localhost");
      if (req.method === "OPTIONS") return send(204, "");
      if (req.method === "GET" && url.pathname === "/config")
        return send(200, {
          file: o.file || null,
          pages: o.pages,
          ids: o.ids,
          keepVersion: o.keepVersion,
          done: [...done],
        });
      if (req.method === "GET" && url.pathname === "/code.js")
        return send(200, readFileSync(o.code, "utf8"), "text/javascript");
      if (req.method === "GET" && url.pathname === "/github") {
        const target = url.searchParams.get("url") || "";
        if (!RELAYED.some((p) => target.startsWith(p)))
          return send(403, { error: "Adresse non relayée : " + target });
        try {
          const r = await o.fetch(target);
          return send(r.status, await r.text(), "text/plain; charset=utf-8");
        } catch (e) {
          // GitHub out of reach: the plugin reads a failure, as with its own fetch
          return send(502, { error: String(e && e.message) });
        }
      }
      if (req.method === "POST" && url.pathname === "/result") {
        const r = JSON.parse(await readBody(req));
        const entry = {
          id: r.id,
          name: r.name,
          version: r.version || null,
          warnings: r.warnings || 0,
          errors: r.errors || [],
          path: null,
        };
        if (r.json && r.file) {
          const place = placeOf(o, r.file);
          mkdirSync(dirname(place.path), { recursive: true });
          writeFileSync(place.path, r.json);
          entry.path = place.path;
          entry.placed = place.placed;
          if (place.note) entry.errors.push(place.note);
        }
        // a component without JSON is not done: the next run tries it again
        if (entry.path) done.add(r.id);
        results.push(entry);
        o.log(
          (entry.path ? "OK  " : "ÉCHEC ") +
            entry.name +
            (entry.version ? " " + entry.version : "") +
            (entry.path ? " : " + relative(process.cwd(), entry.path) : "") +
            (entry.errors.length ? " | " + entry.errors.join(" | ") : ""),
        );
        return send(200, { path: entry.path });
      }
      return send(404, {
        error: "Inconnu : " + req.method + " " + url.pathname,
      });
    } catch (e) {
      return send(500, { error: String(e && e.message) });
    }
  });
  await new Promise((ok, fail) => {
    server.once("error", fail);
    server.listen(o.port, "localhost", ok);
  });
  return {
    port: server.address().port,
    results,
    close: () => new Promise((ok) => server.close(ok)),
  };
}

// ------------------------------------------------------------ command line
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const args = process.argv.slice(2);
  const option = (name) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const list = (name) =>
    (option(name) || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  try {
    const s = await startBatchServer({
      out: option("--out") && resolve(option("--out")),
      file: option("--file"),
      pages: list("--pages"),
      ids: list("--ids"),
      docs: option("--docs") && resolve(option("--docs")),
      keepVersion: args.includes("--keep-version"),
      port: option("--port") ? Number(option("--port")) : undefined,
    });
    console.log(
      "Serveur prêt sur http://localhost:" +
        s.port +
        ". Coller scripts/export-batch.bridge.js dans un figma_execute, jusqu'à ce qu'il ne reste rien.",
    );
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
