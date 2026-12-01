// Batch export: paste as is into a figma_execute, once scripts/batch-server.mjs is started.
// The script loads the plugin code (dist/code.js) from the server and runs it without its
// interface: for each component, the same messages as the designer's clicks (generate, then
// « non » to the version question if the server asks to keep it, then the export, which stores
// the base in the Figma file). Each JSON goes back to the server, which writes it.
// A run stops after BUDGET_MS: run it again until « remaining » is 0.
const SERVER = "http://localhost:9232";
const BUDGET_MS = 200000;

const started = Date.now();
const get = async (path) => {
  const r = await fetch(SERVER + path);
  if (!r.ok) throw new Error("Serveur " + path + " : " + r.status);
  return r;
};
const config = await (await get("/config")).json();
if (config.file && figma.root.name !== config.file)
  throw new Error(
    "Fichier Figma ouvert : « " +
      figma.root.name +
      " ». Attendu : « " +
      config.file +
      " ».",
  );

// The components to export: the ids given, or all those of the pages given, in the order of the pages.
const targets = [];
if (config.ids.length) {
  for (const id of config.ids) {
    const n = await figma.getNodeByIdAsync(id);
    if (!n || (n.type !== "COMPONENT_SET" && n.type !== "COMPONENT"))
      throw new Error("Aucun composant pour l'id " + id);
    targets.push(n);
  }
} else {
  if (typeof figma.loadAllPagesAsync === "function")
    await figma.loadAllPagesAsync();
  for (const name of config.pages) {
    const pg = figma.root.children.find((p) => p.name === name);
    if (!pg) throw new Error("Page introuvable : " + name);
    targets.push(
      ...pg.findAll(
        (n) =>
          n.type === "COMPONENT_SET" ||
          (n.type === "COMPONENT" && n.parent.type !== "COMPONENT_SET"),
      ),
    );
  }
}

// The plugin, without its interface: its messages are kept here, the selection is the one given,
// its window and its local storage are fakes. Everything else goes to the real figma.
const code = await (await get("/code.js")).text();
const messages = [];
const listeners = {};
const storage = {};
let selection = [];
const ui = {
  onmessage: null,
  postMessage: (m) => messages.push(m),
  resize() {},
};
const forward = (real) => (value) =>
  typeof value === "function" ? value.bind(real) : value;
const pageProxy = () => {
  const real = figma.currentPage;
  return new Proxy(
    {},
    {
      get: (_, k) => (k === "selection" ? selection : forward(real)(real[k])),
      set: (_, k, v) => {
        if (k === "selection") selection = v;
        else real[k] = v;
        return true;
      },
    },
  );
};
const fakeFigma = new Proxy(
  {},
  {
    get: (_, k) => {
      if (k === "showUI") return () => {};
      if (k === "ui") return ui;
      if (k === "on" || k === "once")
        return (event, fn) =>
          (listeners[event] = listeners[event] || []).push(fn);
      if (k === "off") return () => {};
      if (k === "currentPage") return pageProxy();
      if (k === "clientStorage")
        return {
          getAsync: async (key) => storage[key],
          setAsync: async (key, v) => {
            storage[key] = v;
          },
          deleteAsync: async (key) => {
            delete storage[key];
          },
        };
      return forward(figma)(figma[k]);
    },
    has: (_, k) => k in figma,
  },
);
// GitHub goes through the server, which relays only the reads of the Canopée repo.
const relayFetch = (url) =>
  fetch(SERVER + "/github?url=" + encodeURIComponent(url));
new Function("figma", "fetch", "__html__", "globalThis", code)(
  fakeFigma,
  relayFetch,
  "",
  {},
);
const send = async (msg) => {
  messages.length = 0;
  await ui.onmessage(msg);
  return messages.slice();
};
await send({ type: "ui-ready" });

const done = new Set(config.done);
const report = [];
let remaining = 0;
for (const node of targets) {
  if (done.has(node.id)) continue;
  if (Date.now() - started > BUDGET_MS) {
    remaining++;
    continue;
  }
  selection = [node];
  const errors = [];
  const generated = await send({ type: "generate" });
  const sheet = generated.find((m) => m.type === "sheet");
  errors.push(
    ...generated.filter((m) => m.type === "error").map((m) => m.message),
  );
  let json = sheet ? sheet.json : null;
  if (sheet && config.keepVersion) {
    const chosen = await send({
      type: "choose-version",
      id: node.id,
      keep: true,
      overhaul: false,
      sheetMd: false,
    });
    const v = chosen.find((m) => m.type === "version");
    if (v) json = v.json;
  }
  if (json) {
    const recorded = await send({ type: "record-export", id: node.id });
    errors.push(
      ...recorded.filter((m) => m.type === "error").map((m) => m.message),
    );
  }
  const parsed = json ? JSON.parse(json) : null;
  const warnings = parsed
    ? (parsed.issues || []).filter((i) => i.level === "warning").length
    : 0;
  await fetch(SERVER + "/result", {
    method: "POST",
    body: JSON.stringify({
      id: node.id,
      name: node.name,
      file: sheet ? sheet.file : null,
      json,
      version: parsed ? parsed.meta.version : null,
      warnings,
      errors,
    }),
  });
  report.push(
    node.name +
      (parsed ? " " + parsed.meta.version : " sans JSON") +
      (warnings ? ", " + warnings + " avertissements" : "") +
      (errors.length ? " | " + errors.join(" | ") : ""),
  );
}
// an empty selection stops the plugin from watching the last component
selection = [];
for (const fn of listeners.selectionchange || []) await fn();
return { exported: report.length, remaining, report };
