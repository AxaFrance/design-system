// Runs dist/code.js (built from src/code.ts) on a simulated Figma (figma-mock.ts) and checks what comes out.
// Each test prepares its own state. Only read-only preparations are shared
// (the exported button, the frozen sheets, the generated scripts) and no test modifies them.
// Run with: npm test
import { afterAll, describe, expect, it } from "vitest";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  fakeClock,
  layer,
  connect,
  page,
  solid,
  alias,
  fakeNetwork,
  tokensFile,
  createFakePlugin,
  runBridge,
  type MockData,
} from "./figma-mock";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// The nomenclature and the outline live in the ai-ready-docs folder, two levels above the plugin folder.
const DOCS = path.join(__dirname, "..", "..", "..");

const PLUGIN = path.join(__dirname, "..");
const SCRIPTS = path.join(PLUGIN, "scripts");
const FIXTURES = path.join(__dirname, "fixtures");

// A shared preparation: computed at the first call, never modified afterwards.
const memo = (fn: MockData) => {
  let p: MockData;
  return () => p || (p = fn());
};

// Temporary folders, deleted at the end of the process.
const folders: string[] = [];
const tempFolder = (prefix: string) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), prefix + "-"));
  folders.push(d);
  return d;
};
afterAll(() => {
  for (const d of folders) fs.rmSync(d, { recursive: true, force: true });
});

// read back as JSON: the objects created in the vm context do not have the prototypes of the test
const plain = (x: MockData) => JSON.parse(JSON.stringify(x));
const key = (o: MockData) => JSON.stringify(o);

// ------------------------------------------------------------ the fake button
// Two variants (state default and hover), a bound color variable, raw
// values, a nested icon whose vector is bound, a text bound to a text
// style and a text without a style.
const VARIABLES = [
  {
    id: "v-b7",
    name: "color/blue/700",
    key: "K-b700",
    variableCollectionId: "C1",
  },
  {
    id: "v-b8",
    name: "color/blue/800",
    key: "K-b800",
    variableCollectionId: "C1",
  },
  {
    id: "v-w",
    name: "color/white",
    key: "K-white",
    variableCollectionId: "CR",
    remote: true,
  },
  {
    id: "v-r",
    name: "radius/medium",
    key: "K-radius",
    variableCollectionId: "C1",
  },
  {
    id: "v-s",
    name: "spacing/small",
    key: "K-space",
    variableCollectionId: "C1",
  },
  // same name as color/blue/700, another collection: a duplicate
  {
    id: "v-b7bis",
    name: "color/blue/700",
    key: "K-b700-bis",
    variableCollectionId: "C3",
  },
];
const COLLECTIONS = [
  {
    id: "C1",
    name: "Primitive",
    key: "CK1",
    modes: [{ modeId: "m1", name: "Mode 1" }],
  },
  {
    id: "CR",
    name: "Primitive",
    key: "CKR",
    remote: true,
    modes: [{ modeId: "m1", name: "Mode 1" }],
  },
  {
    id: "C3",
    name: "Semantic",
    key: "CK3",
    modes: [
      { modeId: "ma", name: "client" },
      { modeId: "mb", name: "prospect" },
    ],
  },
];

// the icon comes from a library (remote), the badge is local
const iconSource = {
  id: "I:1",
  type: "COMPONENT",
  name: "icon/account-balance",
  key: "KEY-ICON",
  remote: true,
  parent: null,
};
const badgeSource = {
  id: "B:1",
  type: "COMPONENT",
  name: "tone=neutral",
  key: "KEY-BADGE",
  remote: false,
  parent: { type: "COMPONENT_SET", name: "Badge" },
};
// proposed in the preferred values of the swap, importable by key
const avatarSet = {
  id: "A:1",
  type: "COMPONENT_SET",
  name: "Avatar",
  key: "KEY-AVATAR",
  remote: true,
  parent: null,
};

const buttonChildren = (hover: boolean, name: string) => {
  const children = [
    layer(
      "INSTANCE",
      "left-icon",
      {
        id: "LI:" + name,
        mainComponent: iconSource,
        layoutSizingHorizontal: "FIXED",
        layoutSizingVertical: "FIXED",
        width: 24,
        height: 24,
        componentPropertyReferences: {
          visible: "showLeftIcon#1:0",
          mainComponent: "leftIcon#1:2",
        },
      },
      [
        layer("VECTOR", "Vector", {
          id: "LV:" + name,
          fills: [solid(1, 1, 1)],
          boundVariables: { fills: [alias("v-w")] },
        }),
      ],
    ),
    layer("TEXT", "label", {
      id: "LA:" + name,
      characters: "Label",
      autoRename: false,
      textStyleId: "S:1",
      fills: [solid(1, 1, 1)],
      boundVariables: { fills: [alias("v-w")] },
      layoutSizingHorizontal: "FILL",
      layoutSizingVertical: "HUG",
      textAlignVertical: "CENTER",
      componentPropertyReferences: { characters: "label#1:1" },
    }),
    layer("TEXT", "caption", {
      id: "CA:" + name,
      characters: "Texte d'aide",
      autoRename: false,
      fills: [solid(0.2, 0.2, 0.2)],
      textStyleId: "",
      fontName: { family: "Source Sans Pro", style: "Regular" },
      fontSize: 14,
      layoutSizingHorizontal: "HUG",
      layoutSizingVertical: "HUG",
      textAlignVertical: "TOP",
      lineHeight: { unit: "PIXELS", value: 20 },
    }),
    layer("INSTANCE", "badge", { mainComponent: badgeSource }),
  ];
  if (hover)
    children.push(
      layer("FRAME", "focus-ring", {
        strokes: [solid(0, 0, 1)],
        strokeWeight: 2,
        boundVariables: { strokes: [alias("v-b7bis")] },
        layoutPositioning: "ABSOLUTE",
        x: -2,
        y: -2,
        constraints: { horizontal: "STRETCH", vertical: "STRETCH" },
      }),
    );
  return children;
};

const buttonVariant = (name: string, x: number, y: number, hover: boolean) =>
  layer(
    "COMPONENT",
    name,
    {
      id: "V:" + name,
      x,
      y,
      fills: [solid(0, 0, 0.56)],
      boundVariables: {
        fills: [alias(hover ? "v-b8" : "v-b7")],
        topLeftRadius: alias("v-r"),
        itemSpacing: alias("v-s"),
      },
      strokes: hover ? [solid(0.8, 0.8, 0.8)] : [],
      strokeWeight: 1,
      strokeAlign: "INSIDE",
      cornerRadius: 8,
      paddingTop: 12,
      paddingBottom: 12,
      paddingLeft: 16,
      paddingRight: 0,
      itemSpacing: 8,
      layoutMode: "HORIZONTAL",
      primaryAxisAlignItems: "CENTER",
      counterAxisAlignItems: "CENTER",
      minWidth: 144,
      clipsContent: !hover,
      layoutSizingHorizontal: "HUG",
      layoutSizingVertical: "HUG",
      explicitVariableModes: hover ? { C3: "ma" } : {},
    },
    buttonChildren(hover, name),
  );

const buttonSet = () =>
  connect(
    layer(
      "COMPONENT_SET",
      "Button",
      {
        id: "S:100",
        key: "KEY-BUTTON",
        description: "Ne doit pas se retrouver dans le JSON.",
        documentationLinks: [{ uri: "https://exemple.test/button" }],
        componentPropertyDefinitions: {
          "showLeftIcon#1:0": { type: "BOOLEAN", defaultValue: true },
          hierarchy: {
            type: "VARIANT",
            defaultValue: "primary",
            variantOptions: ["primary", "secondary"],
          },
          "label#1:1": { type: "TEXT", defaultValue: "Label" },
          state: {
            type: "VARIANT",
            defaultValue: "default",
            variantOptions: ["default", "hover"],
          },
          "leftIcon#1:2": {
            type: "INSTANCE_SWAP",
            defaultValue: "I:1",
            preferredValues: [
              { type: "COMPONENT_SET", key: "KEY-AVATAR" },
              { type: "COMPONENT", key: "KEY-ICON" },
              { type: "COMPONENT", key: "KEY-ABSENT" },
            ],
          },
          "_scrollable#1:3": { type: "BOOLEAN", defaultValue: false },
        },
      },
      [
        // deliberately in disorder: the export must sort
        buttonVariant("state=hover, hierarchy=primary", 64, 184, true),
        buttonVariant("state=default, hierarchy=primary", 64, 64, false),
      ],
    ),
  );

// What Canopée publishes, for the fake button: 2.0.0 lacks radius.medium, 2.1.0 has everything.
// Component tags (slash/3.0.0), candidate versions and those before 2.0.0 are ignored.
const BUTTON_PATHS = [
  "color.blue.700",
  "color.blue.800",
  "color.white",
  "radius.medium",
  "spacing.small",
  "typographie.label.1.semibold",
];
const BUTTON_NETWORK = {
  tags: [
    "slash/3.0.0",
    "2.1.0",
    "2.0.0",
    "2.0.0-RC.1",
    "1.8.0",
    "client/3.2.0",
  ],
  files: {
    "2.0.0": tokensFile(BUTTON_PATHS.filter((c) => c !== "radius.medium")),
    "2.1.0": tokensFile(BUTTON_PATHS.concat("color.red.500")),
    "1.8.0": tokensFile(BUTTON_PATHS),
  },
};

const buttonDocument = (): MockData => {
  const set = buttonSet();
  return {
    fileName: "DS IA ready",
    collections: COLLECTIONS,
    variables: VARIABLES,
    styles: [
      { id: "S:1", name: "label/1/semibold", key: "KEY-STYLE", remote: true },
    ],
    nodes: [iconSource, set],
    importables: { "KEY-ICON": iconSource, "KEY-AVATAR": avatarSet },
    libraries: [{ key: "CKR", libraryName: "Fondations Canopée" }],
    selection: [set],
    network: fakeNetwork(BUTTON_NETWORK),
  };
};

const exportSheet = async (doc: MockData): Promise<MockData> => {
  const plugin = createFakePlugin(doc);
  const rawSheet = await plugin.__test.extract(doc.selection[0]);
  const text = plugin.__test.serialize(rawSheet);
  // read back from the text: the objects created in the vm context do not have the prototypes of the test
  return { plugin, sheet: JSON.parse(text), text };
};

// ------------------------------------------------------------ a component that deviates
const deviationsDocument = (): MockData => {
  const set = connect(
    layer(
      "COMPONENT_SET",
      "BadButton",
      {
        id: "S:200",
        key: "KEY-BAD",
        componentPropertyDefinitions: {
          Size: {
            type: "VARIANT",
            defaultValue: "md",
            variantOptions: ["md", "Large"],
          },
          state: {
            type: "VARIANT",
            defaultValue: "enabled",
            variantOptions: ["enabled", "hover", "disabled"],
          },
          "isSelected#2:0": { type: "BOOLEAN", defaultValue: false },
          "disabled#2:1": { type: "BOOLEAN", defaultValue: false },
          "hasIcon#2:2": { type: "BOOLEAN", defaultValue: false },
          "showIcon#2:3": { type: "BOOLEAN", defaultValue: false },
          variant: {
            type: "VARIANT",
            defaultValue: "a",
            variantOptions: ["a"],
          },
          mode: {
            type: "VARIANT",
            defaultValue: "pressed",
            variantOptions: ["pressed"],
          },
          "text#2:4": { type: "TEXT", defaultValue: "x" },
        },
      },
      [
        layer(
          "COMPONENT",
          "Size=md, state=enabled, isSelected=false",
          { x: 0, y: 0 },
          [
            layer("FRAME", "Frame 27", { id: "F:27" }),
            layer("TEXT", "bad-button-label", {
              characters: "Label",
              autoRename: false,
              componentPropertyReferences: { characters: "text#2:4" },
            }),
            layer("TEXT", "Votre devis en 2 minutes", {
              characters: "Votre devis en 2 minutes",
              autoRename: false,
            }),
            layer("FRAME", "label-and-icon"),
            layer("FRAME", "Wrapper"),
            layer("FRAME", "Left Icon"),
            // an instance named after its component
            layer("INSTANCE", "account_balance", {
              mainComponent: { ...iconSource, name: "account_balance" },
            }),
          ],
        ),
      ],
    ),
  );
  return {
    fileName: "Test",
    collections: [],
    variables: [],
    nodes: [iconSource, set],
    selection: [set],
  };
};

const rules = (sheet: MockData) => sheet.issues.map((i: MockData) => i.rule);
const issuesFor = (sheet: MockData, rule: string, where?: string) =>
  sheet.issues.filter(
    (i: MockData) =>
      i.rule === rule && (where === undefined || i.where === where),
  );

// ------------------------------------------------------------ shared preparations, read only
const button = memo(() => exportSheet(buttonDocument()));
const deviations = memo(() => exportSheet(deviationsDocument()));
const buttonDetail = memo(async () =>
  (await button()).plugin.__test.extractDetail(buttonDocument().selection[0]),
);
const deviationsDetail = memo(async () =>
  (await button()).plugin.__test.extractDetail(
    deviationsDocument().selection[0],
  ),
);
const readJson = (name: string) =>
  JSON.parse(fs.readFileSync(path.join(FIXTURES, name), "utf8"));
// the export of Button in the 0.2 format, one override per variant, frozen on 2026-10-23
const real02 = memo(() => readJson("button-format-0.2.json"));
const real03 = memo(() => readJson("button-format-0.3.json"));

// Real Button: the 50 variants re-expanded, then grouped.
const realGrouping = memo(async () => {
  const { plugin } = await button();
  const { groupOverrides, effectiveStyles } = plugin.__test;
  const real = real02();
  const previous = real.styles;
  const axes = previous.precedence;
  const values: Record<string, MockData> = {};
  for (const a of axes) values[a] = real.api.props[a].enum;
  const withoutWhen = (st: MockData) => {
    const o = JSON.parse(key(st));
    delete o.when;
    return o;
  };
  const baseVariant = {
    cfg: previous.default.when,
    styles: withoutWhen(previous.default),
  };
  const variants = [baseVariant].concat(
    previous.overrides.map((o: MockData) => ({
      cfg: o.when,
      styles: effectiveStyles(
        { default: previous.default, overrides: [o] },
        o.when,
      ),
    })),
  );
  const grouped = groupOverrides(axes, values, variants, baseVariant);
  return { previous, baseVariant, variants, grouped };
});

// The JSON of the extraction, with the two versions that the plugin writes in it. The keys already exist
// (as null): their order does not change.
const withVersions = (
  sheet: MockData,
  version: string,
  tokensVersion: string,
  codeVersion: string,
) => {
  const f = JSON.parse(JSON.stringify(sheet));
  f.meta.version = version;
  f.meta.tokensVersion = tokensVersion;
  f.meta.codeVersion = codeVersion;
  return JSON.stringify(f, null, 2) + "\n";
};

// The plugin opened on a document: ready, with the state that the test gives it.
const openPlugin = async (
  doc: MockData = buttonDocument(),
): Promise<MockData> => {
  const p = createFakePlugin(doc);
  await p.send({ type: "ui-ready" });
  return { doc, p };
};
const generate = async (): Promise<MockData> => {
  const { doc, p } = await openPlugin();
  await p.send({ type: "generate" });
  return { doc, p, msg: p.lastMessage() };
};

// Generated scripts: the bridge for the set S:100, the rebuild of Button.
const BUTTON_03 = path.join(FIXTURES, "button-format-0.3.json");
const bridgeCode = memo(() => {
  const output = path.join(tempFolder("bridge"), "extract.bridge.js");
  execFileSync(
    "node",
    [
      path.join(SCRIPTS, "build-bridge.mjs"),
      "--id",
      "S:100",
      "--output",
      output,
    ],
    { stdio: "pipe" },
  );
  return fs.readFileSync(output, "utf8");
});
const buildReturn = (options: string[]) => {
  const output = path.join(tempFolder("round-trip"), "rebuild.bridge.js");
  execFileSync(
    "node",
    [
      path.join(SCRIPTS, "build-round-trip.mjs"),
      "--json",
      BUTTON_03,
      ...options,
      "--output",
      output,
    ],
    { stdio: "pipe" },
  );
  return fs.readFileSync(output, "utf8");
};
const returnScript = memo(() => buildReturn([]));

// ------------------------------------------------------------ the fake button
describe("The fake button", () => {
  it("first level: formatVersion, meta, api, variants, structure, styles, tokens, textStyles, components, modeCollections, issues, then _tool", async () => {
    const { sheet } = await button();
    expect(Object.keys(sheet)).toStrictEqual([
      "formatVersion",
      "meta",
      "api",
      "variants",
      "structure",
      "styles",
      "tokens",
      "textStyles",
      "components",
      "modeCollections",
      "issues",
      "_tool",
    ]);
    expect(sheet.formatVersion).toBe("0.9");
    expect(sheet._tool).toMatch(/^canopee-export-components \d/);
  });
  it("meta: name, version, tokens version, type, Figma key, library, documentation links", async () => {
    const { sheet } = await button();
    expect(sheet.meta).toStrictEqual({
      name: "Button",
      version: null,
      tokensVersion: null,
      codeVersion: null,
      type: "atom",
      figmaKey: "KEY-BUTTON",
      library: "B2C",
      documentationLinks: ["https://exemple.test/button"],
    });
  });
  it("meta: the library is B2C, whatever the name of the Figma file or of its branch", async () => {
    const { sheet } = await button();
    expect(sheet.meta.library).toBe("B2C");
    expect(!JSON.stringify(sheet).includes("DS IA ready")).toBeTruthy();
  });
  it("meta: version, tokensVersion and codeVersion follow the name, in this order", async () => {
    const { sheet } = await button();
    expect(Object.keys(sheet.meta)).toStrictEqual([
      "name",
      "version",
      "tokensVersion",
      "codeVersion",
      "type",
      "figmaKey",
      "library",
      "documentationLinks",
    ]);
  });
  it("the exact text of the JSON of the button is the reference file test/fixtures/reference-output.json", async () => {
    // Only the plugin version varies in this text: no date, no random identifier.
    const { text } = await button();
    expect(
      text.replace(
        /("_tool": "canopee-export-components )[^"]*"/,
        '$1<version>"',
      ),
    ).toBe(
      fs.readFileSync(path.join(FIXTURES, "reference-output.json"), "utf8"),
    );
  });
  it("the fields handled by the Markdown are absent", async () => {
    const { sheet, text } = await button();
    for (const c of [
      "role",
      "description",
      "platforms",
      "states",
      "interaction",
      "rules",
      "examples",
      "invalidCombinations",
      "_doc_source",
      "_todo_ai",
      "_lint",
      "_collisions",
      "runtime",
    ])
      expect(!text.includes('"' + c + '"'), "present: " + c).toBeTruthy();
    expect(!text.includes("Ne doit pas se retrouver")).toBeTruthy();
    for (const p of Object.values<MockData>(sheet.api.props))
      expect(p.attribute).toBe(undefined);
  });
  it("Figma names kept: camelCase, without the #id suffix, nothing in kebab-case", async () => {
    const { sheet, text } = await button();
    expect(Object.keys(sheet.api.props)).toStrictEqual([
      "state",
      "hierarchy",
      "showLeftIcon",
      "_scrollable",
    ]);
    expect(Object.keys(sheet.structure.slots)).toStrictEqual([
      "label",
      "leftIcon",
    ]);
    expect(!text.includes("#1:")).toBeTruthy();
    expect(!text.includes("show-left-icon")).toBeTruthy();
    expect(sheet.styles.default["left-icon"]).toBeTruthy();
  });
  it("api: enum with default, boolean with controls, nomenclature order", async () => {
    const { sheet } = await button();
    expect(sheet.api.props.state).toStrictEqual({
      type: "enum",
      enum: ["default", "hover"],
      default: "default",
    });
    expect(sheet.api.props.showLeftIcon).toStrictEqual({
      type: "boolean",
      default: true,
      controls: [{ layer: "left-icon", attribute: "visible" }],
    });
  });
  it("slots: controls read from componentPropertyReferences, named default swap", async () => {
    const { sheet } = await button();
    expect(sheet.structure.slots.label).toStrictEqual({
      as: "children",
      default: { text: "Label" },
      controls: [{ layer: "label", attribute: "text" }],
    });
    expect(sheet.structure.slots.leftIcon).toStrictEqual({
      accepts: "Instance",
      default: { swap: "icon/account-balance" },
      preferred: ["Avatar", "icon/account-balance"],
      controls: [{ layer: "left-icon", attribute: "component" }],
    });
  });
  it("text: default value in the slot", async () => {
    const { sheet } = await button();
    expect(sheet.structure.slots.label.default).toStrictEqual({
      text: "Label",
    });
  });
  it("text: sizing only when it differs from hug and top", async () => {
    const { sheet } = await button();
    expect(sheet.styles.default.label.layout).toStrictEqual({
      sizingH: "fill",
      textAlignVertical: "center",
    });
    expect(sheet.styles.default.caption.layout).toBe(undefined);
  });
  it("root: layout.clip always written, never on a sub-layer", async () => {
    const { sheet } = await button();
    expect(sheet.styles.default.root.layout.clip).toBe(true);
    expect(sheet.styles.overrides[0].styles.root.layout.clip).toBe(false);
    expect(sheet.styles.default["left-icon"].layout.clip).toBe(undefined);
  });
  it("absolutely positioned layer: constraints in lowercase", async () => {
    const { sheet } = await button();
    expect(sheet.styles.overrides[0].styles["focus-ring"].layout).toStrictEqual(
      {
        absolute: true,
        x: -2,
        y: -2,
        constraints: { horizontal: "stretch", vertical: "stretch" },
      },
    );
  });
  it("variants: values and position, sorted in the order of the properties", async () => {
    const { sheet } = await button();
    expect(sheet.variants).toStrictEqual([
      {
        values: { state: "default", hierarchy: "primary" },
        position: [64, 64],
      },
      { values: { state: "hover", hierarchy: "primary" }, position: [64, 184] },
    ]);
  });
  it("bound value: { token } for the color, the radius and the spacing", async () => {
    const r = (await button()).sheet.styles.default.root;
    expect(r.background).toStrictEqual({ token: "color/blue/700" });
    expect(r.radius).toStrictEqual({ token: "radius/medium" });
    expect(r.gap).toStrictEqual({ token: "spacing/small" });
  });
  it("raw value: { raw } and an issue in issues, except the zero value", async () => {
    const { sheet } = await button();
    const r = sheet.styles.default.root;
    expect(r.padding.top).toStrictEqual({ raw: 12 });
    expect(r.padding.right).toStrictEqual({ raw: 0 });
    expect(r.layout.minWidth).toStrictEqual({ raw: 144 });
    expect(
      issuesFor(sheet, "raw-value", "styles.root.padding.top").length,
    ).toBe(1);
    expect(
      issuesFor(sheet, "raw-value", "styles.root.layout.minWidth").length,
    ).toBe(0);
    expect(
      issuesFor(sheet, "raw-value", "styles.root.padding.right").length,
    ).toBe(0);
    expect(issuesFor(sheet, "raw-value", "styles.root.stroke").length).toBe(1);
    expect(
      issuesFor(sheet, "raw-value", "styles.left-icon.layout.width").length,
    ).toBe(1);
  });
  it("the same issue repeated in several variants is reported once, with its count", async () => {
    const { sheet } = await button();
    const seen = new Set();
    for (const i of sheet.issues.filter(
      (x: MockData) => x.rule === "raw-value",
    )) {
      const c = i.where + "|" + i.message;
      expect(!seen.has(c), "doublon : " + c).toBeTruthy();
      seen.add(c);
      expect(i.occurrences >= 1).toBeTruthy();
    }
  });
  it("text bound to a style: textStyle, without the detailed typography", async () => {
    const { sheet } = await button();
    expect(sheet.styles.default.label.textStyle).toBe("label/1/semibold");
    expect(sheet.styles.default.label.typography).toBe(undefined);
    expect(sheet.styles.default.label.textColor).toStrictEqual({
      token: "color/white",
    });
  });
  it("text without a style: detailed typography kept and issue reported", async () => {
    const { sheet } = await button();
    expect(sheet.styles.default.caption.typography.fontSize).toBe(14);
    expect(sheet.styles.default.caption.textStyle).toBe(undefined);
    expect(issuesFor(sheet, "text-style", "styles.caption").length).toBe(1);
    expect(issuesFor(sheet, "text-style", "styles.label").length).toBe(0);
  });
  it("nested icon: color of the first vector under <layer>/vector", async () => {
    const { sheet } = await button();
    expect(sheet.styles.default["left-icon/vector"]).toStrictEqual({
      background: { token: "color/white" },
    });
  });
  it("hover override: only what changes", async () => {
    const ov = (await button()).sheet.styles.overrides;
    expect(ov.length).toBe(1);
    expect(ov[0].when).toStrictEqual({ state: "hover" });
    expect(ov[0].styles.root.background).toStrictEqual({
      token: "color/blue/800",
    });
    expect(ov[0].styles.root.stroke).toStrictEqual({ raw: "#CCCCCC" });
    expect(ov[0].styles.root.padding).toBe(undefined);
    expect(ov[0].styles["focus-ring"].stroke).toStrictEqual({
      token: "color/blue/700",
    });
    expect(ov[0].styles.modes).toStrictEqual({ Semantic: "client" });
  });
  it("trees: base with an empty when, then the structure specific to hover, and no more precedence", async () => {
    const { sheet } = await button();
    expect(Object.keys(sheet.styles)).toStrictEqual(["default", "overrides"]);
    expect(sheet.structure.trees.length).toBe(2);
    expect(sheet.structure.trees[0].when).toStrictEqual({});
    expect(sheet.structure.trees[1].when).toStrictEqual({ state: "hover" });
    expect(
      sheet.structure.trees[0].tree.map((t: MockData) => t.name),
    ).toStrictEqual(["left-icon", "label", "caption", "badge"]);
    expect(sheet.structure.trees[0].tree[0]).toStrictEqual({
      name: "left-icon",
      type: "instance",
      component: "icon/account-balance",
    });
    expect(sheet.structure.trees[1].tree.slice(-1)[0]).toStrictEqual({
      name: "focus-ring",
      type: "frame",
    });
    expect(sheet.structure.uses).toStrictEqual([
      "Badge",
      "icon/account-balance",
    ]);
    for (const name of sheet.structure.uses)
      expect(
        sheet.components[name],
        "absent de components : " + name,
      ).toBeTruthy();
  });
  it("tokens index: each variable once, sorted, with library, collection and key", async () => {
    const { sheet } = await button();
    expect(Object.keys(sheet.tokens)).toStrictEqual([
      "color/blue/700",
      "color/blue/800",
      "color/white",
      "radius/medium",
      "spacing/small",
    ]);
    expect(sheet.tokens["color/white"]).toStrictEqual({
      library: "Fondations Canopée",
      collection: "Primitive",
      key: "K-white",
    });
    expect(sheet.tokens["color/blue/700"]).toStrictEqual({
      library: "B2C",
      collection: "Primitive",
      key: "K-b700",
    });
  });
  it("textStyles index: name, library (null if remote), key", async () => {
    const { sheet } = await button();
    expect(sheet.textStyles).toStrictEqual({
      "label/1/semibold": { library: null, key: "KEY-STYLE" },
    });
  });
  it("components index: instances, default swap and preferred values, sorted by name", async () => {
    const { sheet } = await button();
    expect(sheet.components).toStrictEqual({
      Avatar: { library: null, key: "KEY-AVATAR" },
      Badge: { library: "B2C", key: "KEY-BADGE" },
      "icon/account-balance": { library: null, key: "KEY-ICON" },
    });
    expect(Object.keys(sheet.components)).toStrictEqual([
      "Avatar",
      "Badge",
      "icon/account-balance",
    ]);
    for (const name of sheet.structure.slots.leftIcon.preferred)
      expect(sheet.components[name]).toBeTruthy();
  });
  it("preferred value not found: reported, not added", async () => {
    const { sheet, text } = await button();
    expect(
      issuesFor(sheet, "preferred-value", "structure.slots.leftIcon").length,
    ).toBe(1);
    expect(!text.includes('KEY-ABSENT",')).toBeTruthy();
  });
  it("modeCollections index: collection of the set mode, with its key", async () => {
    const { sheet } = await button();
    expect(sheet.modeCollections).toStrictEqual({
      Semantic: { library: "B2C", key: "CK3" },
    });
  });
  it("duplicate variable: reported in issues, the smallest key kept", async () => {
    const { sheet } = await button();
    expect(
      issuesFor(sheet, "token-duplicate", "tokens.color/blue/700").length,
    ).toBe(1);
  });
  it("a compliant component gets no nomenclature issue", async () => {
    const { sheet } = await button();
    const e = sheet.issues.filter(
      (i: MockData) =>
        /^(prop|layer|component)-/.test(i.rule) &&
        i.rule !== "prop-outside-nomenclature",
    );
    expect(e).toStrictEqual([]);
    expect(
      !sheet.issues.some((i: MockData) => i.level === "error"),
    ).toBeTruthy();
  });
  it("property with an underscore: info, not an error", async () => {
    const i = issuesFor(
      (await button()).sheet,
      "prop-outside-nomenclature",
      "api.props._scrollable",
    );
    expect(i.length).toBe(1);
    expect(i[0].level).toBe("info");
  });
  it("issues: a single list, sorted, without duplicates", async () => {
    const { sheet } = await button();
    const sig = sheet.issues.map(
      (i: MockData) => i.level + "|" + i.rule + "|" + i.where + "|" + i.message,
    );
    expect(new Set(sig).size).toBe(sig.length);
    const rank: Record<string, number> = { error: 0, warning: 1, info: 2 };
    for (let k = 1; k < sheet.issues.length; k++)
      expect(
        rank[sheet.issues[k - 1].level] <= rank[sheet.issues[k].level],
      ).toBeTruthy();
  });
  it("determinism: same file, same text", async () => {
    const { plugin, text } = await button();
    const second = await exportSheet(buttonDocument());
    const same = await plugin.__test.extract(buttonDocument().selection[0]);
    expect(second.text).toBe(text);
    expect(plugin.__test.serialize(same)).toBe(text);
    expect(text.endsWith("}\n")).toBeTruthy();
    expect(!/\d{4}-\d{2}-\d{2}/.test(text), "a date in the file").toBeTruthy();
  });
  it("guard: if the output of the button changes, VERSION goes up and test/fixtures/guard-fingerprint.json follows", async () => {
    const { plugin, sheet } = await button();
    const withoutTool = JSON.stringify(
      Object.fromEntries(Object.entries(sheet).filter(([k]) => k !== "_tool")),
    );
    const fingerprint = crypto
      .createHash("sha256")
      .update(withoutTool)
      .digest("hex");
    const ref = readJson("guard-fingerprint.json");
    const version = plugin.__test.VERSION;
    if (fingerprint !== ref.fingerprint && version === ref.version)
      expect.fail(
        "The output of the mock button changed without VERSION changing. Raise VERSION in src/code.ts, then update test/fixtures/guard-fingerprint.json with the new version and the fingerprint " +
          fingerprint +
          ".",
      );
    expect(
      version === ref.version && fingerprint === ref.fingerprint,
      'test/fixtures/guard-fingerprint.json is out of date. Write { "version": "' +
        version +
        '", "fingerprint": "' +
        fingerprint +
        '" }.',
    ).toBeTruthy();
  });
  it("occurrences: the number of variants where the issue appears, absent if none", async () => {
    const { plugin, sheet } = await button();
    const occ = (where: string) =>
      issuesFor(sheet, "raw-value", where)[0].occurrences;
    expect(occ("styles.root.padding.top")).toBe(2);
    expect(occ("styles.left-icon.layout.width")).toBe(2);
    expect(occ("styles.root.stroke")).toBe(1);
    const { variantsPerIssue, issueSignature } = plugin.__test;
    const d = {
      level: "warning",
      rule: "raw-value",
      where: "styles.a.gap",
      message: "m",
    };
    expect(
      variantsPerIssue([{ a: { gap: { raw: 4 } } }]).get(issueSignature(d)),
    ).toBe(undefined);
  });
});

// ------------------------------------------------------------ the reads that fail
describe("The reads that fail", () => {
  const trap = (node: MockData, field: PropertyKey) =>
    Object.defineProperty(node, field, {
      get() {
        throw new Error("lecture refusée");
      },
      configurable: true,
    });
  const casing = memo(async () => {
    const doc = buttonDocument();
    for (const v of doc.selection[0].children)
      trap(
        v.children.find((c: MockData) => c.name === "caption"),
        "fills",
      );
    const p = createFakePlugin(doc);
    const readVariable = p.figma.variables.getVariableByIdAsync;
    p.figma.variables.getVariableByIdAsync = async (id: string) => {
      if (id === "v-r") throw new Error("variable illisible");
      return readVariable(id);
    };
    return JSON.parse(
      p.__test.serialize(await p.__test.extract(doc.selection[0])),
    );
  });

  it("a layer with a property that throws an exception: the export succeeds, with a read-failed issue at its location", async () => {
    const c = await casing();
    const e = issuesFor(c, "read-failed", "styles.caption");
    expect(e.length).toBe(1);
    expect(e[0].level).toBe("error");
    expect(e[0].message).toBe(
      "Lecture impossible : lecture refusée. Cette partie du JSON est incomplète.",
    );
    expect(c.styles.default.caption).toBe(undefined);
    expect(c.styles.default.label.textColor).toStrictEqual({
      token: "color/white",
    });
    expect(c.variants.length).toStrictEqual(2);
  });
  it("an unreadable variable: value written raw, error at the tokens location, rest of the JSON produced", async () => {
    const c = await casing();
    const e = issuesFor(c, "read-failed", "tokens");
    expect(e.length).toBe(1);
    expect(e[0].message).toMatch(
      /^Lecture impossible : variable illisible\. La variable v-r n'a pas pu être lue.* Cette partie du JSON est incomplète\.$/,
    );
    expect(c.styles.default.root.radius).toStrictEqual({ raw: 8 });
    expect(c.styles.default.root.background).toStrictEqual({
      token: "color/blue/700",
    });
    expect(!("radius/medium" in c.tokens)).toBeTruthy();
  });
  it("without an exception, no read-failed issue", async () => {
    expect(issuesFor((await button()).sheet, "read-failed").length).toBe(0);
  });
});

// ------------------------------------------------------------ the breakpoint property
describe("The breakpoint variant property", () => {
  const cell = (name: string, spacing: number) =>
    layer(
      "COMPONENT",
      name,
      {
        x: 0,
        y: 0,
        layoutMode: "HORIZONTAL",
        itemSpacing: spacing,
        layoutSizingHorizontal: "FIXED",
        layoutSizingVertical: "FIXED",
        width: 100,
        height: 40,
      },
      [],
    );
  const breakpointSet = () =>
    connect(
      layer(
        "COMPONENT_SET",
        "Banner",
        {
          id: "S:900",
          key: "KEY-BANNER",
          componentPropertyDefinitions: {
            breakpoint: {
              type: "VARIANT",
              defaultValue: "1024",
              variantOptions: ["1024", "0"],
            },
            colorScheme: {
              type: "VARIANT",
              defaultValue: "light",
              variantOptions: ["light", "dark"],
            },
          },
        },
        [
          cell("breakpoint=1024, colorScheme=light", 24),
          cell("breakpoint=1024, colorScheme=dark", 24),
          cell("breakpoint=0, colorScheme=light", 8),
          cell("breakpoint=0, colorScheme=dark", 8),
        ],
      ),
    );
  const exportBanner = () => {
    const set = breakpointSet();
    return exportSheet({
      fileName: "Test",
      collections: [],
      variables: [],
      nodes: [set],
      selection: [set],
    });
  };

  it("breakpoint leaves api.props and meta lists the widths in ascending order, after library", async () => {
    const { sheet } = await exportBanner();
    expect(sheet.api.props.breakpoint).toBeUndefined();
    expect(sheet.api.props.colorScheme).toBeDefined();
    expect(sheet.meta.breakpoints).toStrictEqual([0, 1024]);
    const keys = Object.keys(sheet.meta);
    expect(keys.indexOf("breakpoints")).toBe(keys.indexOf("library") + 1);
  });
  it("the base style is the smallest breakpoint, the default of Figma comes as an override", async () => {
    const { sheet } = await exportBanner();
    expect(sheet.styles.default.when.breakpoint).toBe("0");
    expect(sheet.styles.default.when.colorScheme).toBe("light");
    expect(sheet.styles.default.root.gap).toStrictEqual({ raw: 8 });
    const wide = sheet.styles.overrides.find(
      (o: MockData) => o.when.breakpoint === "1024",
    );
    expect(wide).toBeDefined();
    expect(wide.styles.root.gap).toStrictEqual({ raw: 24 });
  });
  it("the variants list keeps breakpoint in its values", async () => {
    const { sheet } = await exportBanner();
    expect(sheet.variants.length).toBe(4);
    for (const v of sheet.variants)
      expect(["0", "1024"]).toContain(v.values.breakpoint);
  });
  it("without a breakpoint property, meta has no breakpoints", async () => {
    const { sheet } = await button();
    expect("breakpoints" in sheet.meta).toBe(false);
  });
});

// ------------------------------------------------------------ the grouping of the overrides
describe("The grouping of the overrides", () => {
  it("real Button: the re-expansion of the 50 variants equals the original styles", async () => {
    const { plugin } = await button();
    const { effectiveStyles, canonical } = plugin.__test;
    const { previous, baseVariant, variants, grouped } = await realGrouping();
    expect(variants.length).toBe(50);
    const norm = (st: MockData) =>
      canonical(effectiveStyles({ default: st }, {}));
    for (const v of variants)
      expect(
        canonical(
          effectiveStyles(
            { default: baseVariant.styles, overrides: grouped },
            v.cfg,
          ),
        ),
        key(v.cfg),
      ).toBe(norm(v.styles));
  });
  it("real Button: clearly fewer overrides, and the client theme carries its radius", async () => {
    const { grouped } = await realGrouping();
    expect(grouped.length < 30, "surcharges : " + grouped.length).toBeTruthy();
    const client = grouped.find(
      (o: MockData) => key(o.when) === '{"_theme":"client"}',
    );
    expect(client).toBeTruthy();
    expect(JSON.parse(key(client.styles.root.radius))).toStrictEqual({
      token: "border/radius/8",
    });
  });
  it("two overrides that target the same variant do not contradict each other", async () => {
    const { plugin } = await button();
    const { matches } = plugin.__test;
    const { variants, grouped } = await realGrouping();
    for (const v of variants) {
      const seen: Record<string, MockData> = {};
      for (const o of grouped) {
        if (!matches(o.when, v.cfg)) continue;
        for (const c of Object.keys(o.styles))
          for (const f of Object.keys(o.styles[c])) {
            const k = c + "|" + f;
            const x = key(o.styles[c][f]);
            expect(
              !(k in seen) || seen[k] === x,
              "contradiction on " + k + " for " + key(v.cfg),
            ).toBeTruthy();
            seen[k] = x;
          }
      }
    }
  });
  it("grouping: a field that disappeared is written null, and the result is stable", async () => {
    const { groupOverrides } = (await button()).plugin.__test;
    const d = {
      cfg: { a: "x", b: "p" },
      styles: { root: { gap: { raw: 4 }, radius: { raw: 2 } } },
    };
    const vs = [
      d,
      { cfg: { a: "y", b: "p" }, styles: { root: { gap: { raw: 4 } } } },
      { cfg: { a: "y", b: "q" }, styles: { root: { gap: { raw: 4 } } } },
      {
        cfg: { a: "x", b: "q" },
        styles: { root: { gap: { raw: 4 }, radius: { raw: 2 } } },
      },
    ];
    const r = groupOverrides(
      ["a", "b"],
      { a: ["x", "y"], b: ["p", "q"] },
      vs,
      d,
    );
    expect(JSON.parse(key(r))).toStrictEqual([
      { when: { a: "y" }, styles: { root: { radius: null } } },
    ]);
    expect(
      key(groupOverrides(["a", "b"], { a: ["x", "y"], b: ["p", "q"] }, vs, d)),
    ).toBe(key(r));
  });
  it("self-check: an inconsistent input throws an error that names the variant", async () => {
    const { groupOverrides } = (await button()).plugin.__test;
    const d = { cfg: { a: "x" }, styles: { root: { gap: { raw: 4 } } } };
    const vs = [
      d,
      { cfg: { a: "y" }, styles: { root: { gap: { raw: 8 } } } },
      { cfg: { a: "y" }, styles: { root: { gap: { raw: 12 } } } },
    ];
    expect(() => groupOverrides(["a"], { a: ["x", "y"] }, vs, d)).toThrow(
      /incohérent.*"a":"y"/,
    );
  });
  it("matches: a value, a list of values, or an empty when", async () => {
    const { matches } = (await button()).plugin.__test;
    expect(matches({ a: "x" }, { a: "x", b: "p" })).toBe(true);
    expect(matches({ a: "x" }, { a: "y" })).toBe(false);
    expect(matches({ a: ["x", "y"] }, { a: "y" })).toBe(true);
    expect(matches({ a: ["x", "y"] }, { a: "z" })).toBe(false);
    expect(matches({ a: "x", b: ["p"] }, { a: "x", b: "q" })).toBe(false);
    expect(matches({}, { a: "x" })).toBe(true);
  });
  it("effectiveStyles: the default without when, the overrides that target, null that removes, emptied layer that disappears", async () => {
    const { effectiveStyles, canonical } = (await button()).plugin.__test;
    const st = {
      default: {
        when: { a: "x" },
        root: { gap: { raw: 4 }, radius: { raw: 2 } },
        icon: { opacity: 0.5 },
      },
      overrides: [
        {
          when: { a: "y" },
          styles: { root: { radius: null }, ring: { opacity: 0.2 } },
        },
        { when: { a: ["y", "z"] }, styles: { icon: { opacity: null } } },
        { when: { a: "x" }, styles: { ring: { opacity: null } } },
      ],
    };
    expect(canonical(effectiveStyles(st, { a: "x" }))).toBe(
      canonical({
        root: { gap: { raw: 4 }, radius: { raw: 2 } },
        icon: { opacity: 0.5 },
      }),
    );
    expect(canonical(effectiveStyles(st, { a: "y" }))).toBe(
      canonical({ root: { gap: { raw: 4 } }, ring: { opacity: 0.2 } }),
    );
    expect(canonical(effectiveStyles(st, { a: "z" }))).toBe(
      canonical({ root: { gap: { raw: 4 }, radius: { raw: 2 } } }),
    );
    expect(st.default.root.radius.raw, "the default is not modified").toBe(2);
  });
  it("canonical: sorted keys, absent distinct from null", async () => {
    const { canonical } = (await button()).plugin.__test;
    expect(canonical({ b: 1, a: [2, { d: 3, c: null }] })).toBe(
      canonical({ a: [2, { c: null, d: 3 }], b: 1 }),
    );
    expect(canonical(undefined)).not.toBe(canonical(null));
  });
  it("occurrences of real Button: the raw minimum width is no longer an issue, a minimum size carries no token", async () => {
    const { plugin } = await button();
    const { effectiveStyles, variantsPerIssue, issueSignature } = plugin.__test;
    const fb = real03();
    const byVariant = fb.variants.map((v: MockData[]) =>
      plain(effectiveStyles(fb.styles, v.values)),
    );
    const n = variantsPerIssue(byVariant);
    const i = fb.issues.find(
      (x: MockData) => x.where === "styles.root.layout.minWidth",
    );
    expect(n.get(issueSignature(i))).toBe(undefined);
  });
  it("applicableTree: configs takes precedence over when, and only applies to its variants", async () => {
    const { applicableTree } = (await button()).plugin.__test;
    const trees = [
      { when: {}, tree: "A" },
      { when: { a: "y" }, tree: "C" },
      {
        when: {},
        configs: [
          { a: "x", b: "p" },
          { a: "y", b: "q" },
        ],
        tree: "B",
      },
    ];
    const tree = (cfg: MockData) => applicableTree(trees, cfg).tree;
    expect(tree({ a: "x", b: "p" })).toBe("B");
    expect(tree({ a: "y", b: "q" })).toBe("B");
    expect(tree({ b: "p", a: "x" })).toBe("B");
    expect(tree({ a: "x", b: "q" })).toBe("A");
    expect(tree({ a: "y", b: "p" })).toBe("C");
  });
  it("working copies: a single prefix removed, for the component name and the file name", async () => {
    const { withoutCopyPrefix, fileName, COPY_PREFIXES } = (await button())
      .plugin.__test;
    expect(plain(COPY_PREFIXES)).toStrictEqual(["Test/", "Retour/", "IA/"]);
    expect(withoutCopyPrefix("Test/Button")).toBe("Button");
    expect(withoutCopyPrefix("Retour/Tag")).toBe("Tag");
    expect(withoutCopyPrefix("IA/Tag")).toBe("Tag");
    expect(withoutCopyPrefix("Retour/IA/Tag")).toBe("IA/Tag");
    expect(withoutCopyPrefix("native/SelectList")).toBe("native/SelectList");
    expect(fileName("Retour/Button")).toBe("button.json");
    expect(fileName("IA/InputText")).toBe("inputtext.json");
  });
  const propertiesPage = () =>
    fs.readFileSync(path.join(DOCS, "regles", "03-proprietes.md"), "utf8");
  // The plugin opened with a given Properties page, read on the fake network.
  const openWithRules = async (options: MockData) => {
    const doc = buttonDocument();
    doc.network = fakeNetwork({ ...BUTTON_NETWORK, ...options });
    const p = createFakePlugin(doc);
    await p.send({ type: "ui-ready" });
    return {
      doc,
      p,
      banners: p.messages
        .filter((m: MockData) => m.type === "rules")
        .map((m: MockData) => m.warning),
    };
  };
  const replaceText = (text: string, before: string, after: string) => {
    expect(
      text.includes(before),
      "text missing from the page: " + before,
    ).toBeTruthy();
    return text.replace(before, after);
  };
  const embeddedCopy = async () => {
    const t = (await button()).plugin.__test;
    return plain({
      order: t.ORDER,
      fixed: t.FIXED_VALUES,
      trueFalse: t.TRUE_FALSE_VARIANTS,
      synonyms: t.SYNONYMS,
    });
  };
  const activeRules = (p: MockData) =>
    plain({
      order: p.__test.ORDER,
      fixed: p.__test.FIXED_VALUES,
      trueFalse: p.__test.TRUE_FALSE_VARIANTS,
      synonyms: p.__test.SYNONYMS,
    });
  it("nomenclature: the constants of code.js follow the tables of 03-proprietes.md", async () => {
    const {
      ORDER,
      FIXED_VALUES,
      TRUE_FALSE_VARIANTS,
      SYNONYMS,
      PRIORITY,
      readPropertyRules,
    } = (await button()).plugin.__test;
    const rules = plain(readPropertyRules(propertiesPage()));
    expect(plain(ORDER)).toStrictEqual(rules.order);
    expect(plain(FIXED_VALUES)).toStrictEqual(rules.fixed);
    expect(plain(TRUE_FALSE_VARIANTS)).toStrictEqual(rules.trueFalse);
    expect(plain(SYNONYMS)).toStrictEqual(rules.synonyms);
    expect([...plain(PRIORITY)].sort()).toStrictEqual(
      [...rules.order[0]].sort(),
    );
  });
  it("rules: the plugin reads the page on the ai-ready-docs branch, once, without a banner if all is well", async () => {
    const { doc, p, banners } = await openWithRules({
      rules: propertiesPage(),
    });
    await p.send({ type: "ui-ready" });
    expect(banners).toStrictEqual([]);
    expect(
      doc.network.calls.filter(
        (u: string) =>
          u ===
          "https://raw.githubusercontent.com/AxaFrance/design-system/ai-ready-docs/ai-ready-docs/regles/03-proprietes.md",
      ).length,
    ).toBe(1);
    expect(activeRules(p)).toStrictEqual(await embeddedCopy());
  });
  it("rules: the first check follows an imposed value changed in the doc", async () => {
    const page = replaceText(
      propertiesPage(),
      "| hierarchy | Variante | primary, secondary, tertiary |",
      "| hierarchy | Variante | primary, tertiary |",
    );
    const { p, banners } = await openWithRules({ rules: page });
    await p.send({ type: "check" });
    expect(banners).toStrictEqual([]);
    expect(
      p
        .lastMessage()
        .issues.some(
          (i: MockData) =>
            i.rule === "prop-values" &&
            i.where === "api.props.hierarchy" &&
            i.message.includes("secondary"),
        ),
    ).toBeTruthy();
  });
  it("rules: the check follows a name to avoid added in the doc", async () => {
    const page = replaceText(
      propertiesPage(),
      "| invalid | tone |",
      "| invalid | tone |\n| hierarchy | importance |",
    );
    const { p } = await openWithRules({ rules: page });
    await p.send({ type: "check" });
    expect(
      p
        .lastMessage()
        .issues.some(
          (i: MockData) =>
            i.rule === "prop-synonym" &&
            i.where === "api.props.hierarchy" &&
            i.message.includes("importance"),
        ),
    ).toBeTruthy();
  });
  it("rules: a new property of the doc takes its place and its values", async () => {
    const page = replaceText(
      propertiesPage(),
      "| show* | Booléen |",
      "| density | Variante | compact, comfortable | La densité. | Non |\n| show* | Booléen |",
    );
    const { p, banners } = await openWithRules({ rules: page });
    expect(banners).toStrictEqual([]);
    expect(plain(p.__test.ORDER)[0].at(-1)).toBe("density");
    expect(plain(p.__test.FIXED_VALUES).density).toStrictEqual([
      "compact",
      "comfortable",
    ]);
  });
  it("rules: a sentence added in a list suspends the check and says so", async () => {
    const page = replaceText(
      propertiesPage(),
      "| state | Variante | default, hover, focus, press |",
      "| state | Variante | default, hover, focus, press, et quelques autres |",
    );
    const { p, banners } = await openWithRules({ rules: page });
    expect(banners).toStrictEqual([
      "La doc ne donne plus de liste de valeurs pour state. Le plugin ne contrôle plus ces valeurs.",
    ]);
    expect(plain(p.__test.FIXED_VALUES).state).toBe(undefined);
  });
  for (const [scenario, options] of [
    ["GitHub injoignable", { outage: true }],
    ["une page absente", { status: 404 }],
    [
      "une page sans le tableau des noms à éviter",
      {
        rules:
          "## Variantes et booléens\n\n| a | b | c |\n|---|---|---|\n| state | Variante | default |\n\n## Contenu\n",
      },
    ],
    [
      "une page au type inconnu",
      {
        rules:
          "## Variantes et booléens\n\n| a | b | c |\n|---|---|---|\n| state | Propriété | default |\n",
      },
    ],
    ["une page vide", { rules: "" }],
  ]) {
    it(
      "règles : " +
        scenario +
        ", le plugin garde sa copie et affiche le bandeau",
      async () => {
        const { p, banners } = await openWithRules(options);
        expect(banners).toStrictEqual([p.__test.UNREADABLE_RULES_MESSAGE]);
        expect(activeRules(p)).toStrictEqual(await embeddedCopy());
      },
    );
  }
  it("rules: a GitHub that does not answer does not block for more than 3 seconds", async () => {
    const clock = fakeClock();
    const doc = buttonDocument();
    doc.network = fakeNetwork({ ...BUTTON_NETWORK, mute: true });
    doc.clock = clock;
    const p = createFakePlugin(doc);
    const ready = p.send({ type: "ui-ready" });
    await clock.advance(3000);
    await ready;
    expect(
      p.messages
        .filter((m: MockData) => m.type === "rules")
        .map((m: MockData) => m.warning),
    ).toStrictEqual([p.__test.UNREADABLE_RULES_MESSAGE]);
    expect(
      p.messages.some((m: MockData) => m.type === "selection"),
    ).toBeTruthy();
  });
  it("tokens: a published file with the new typography prefix is recognized", async () => {
    const { publishedPaths } = (await button()).plugin.__test;
    expect([
      ...publishedPaths(plain(tokensFile(["typography.label.1.semibold"]))),
    ]).toStrictEqual(["typography.label.1.semibold"]);
  });
  it("raw sizes: a fixed width is reported, not that of a stretched absolute layer", async () => {
    const { stylesIssues } = (await button()).plugin.__test;
    const styles = {
      default: {
        icon: {
          layout: {
            sizingH: "fixed",
            width: { raw: 24 },
            sizingV: "fixed",
            height: { raw: 24 },
          },
        },
        ring: {
          layout: {
            absolute: true,
            x: -2,
            y: -2,
            constraints: { horizontal: "stretch", vertical: "stretch" },
            sizingH: "fixed",
            width: { raw: 40 },
            sizingV: "fixed",
            height: { raw: 40 },
          },
        },
        barre: {
          layout: {
            absolute: true,
            x: 0,
            y: 0,
            constraints: { horizontal: "stretch", vertical: "top" },
            width: { raw: 40 },
            height: { raw: 8 },
          },
        },
      },
    };
    const where = Array.from(
      stylesIssues(styles).map((i: MockData) => i.where),
    ).sort();
    expect(where).toStrictEqual([
      "styles.barre.layout.height",
      "styles.icon.layout.height",
      "styles.icon.layout.width",
    ]);
  });
  it("raw sizes: the size of a drawn layer, a shape or a group, is not reported", async () => {
    const { stylesIssues } = (await button()).plugin.__test;
    const size = (w: number) => ({
      layout: {
        sizingH: "fixed",
        width: { raw: w },
        sizingV: "fixed",
        height: { raw: w },
      },
    });
    const styles = {
      default: { track: size(29), box: size(24) },
      overrides: [{ when: { size: "small" }, styles: { track: size(13) } }],
    };
    const where = (drawn?: Set<string>) =>
      Array.from(
        stylesIssues(styles, drawn).map((i: MockData) => i.where),
      ).sort();
    expect(where(new Set(["track"]))).toStrictEqual([
      "styles.box.layout.height",
      "styles.box.layout.width",
    ]);
    // without the set, the size of the track is reported, once per raw value
    expect(where()).toStrictEqual([
      "styles.box.layout.height",
      "styles.box.layout.width",
      "styles.track.layout.height",
      "styles.track.layout.height",
      "styles.track.layout.width",
      "styles.track.layout.width",
    ]);
  });
  it("paints: a color bound to a token keeps its opacity, written only below 100 %", async () => {
    const shape = (name: string, opacity?: number) =>
      layer("ELLIPSE", name, {
        strokes: [
          opacity === undefined
            ? solid(0, 0, 0.56)
            : { ...solid(0, 0, 0.56), opacity },
        ],
        strokeWeight: 3,
        boundVariables: { strokes: [alias("v-b7")] },
      });
    const set = connect(
      layer(
        "COMPONENT_SET",
        "Ring",
        {
          id: "S:400",
          key: "KEY-RING",
          componentPropertyDefinitions: {
            size: {
              type: "VARIANT",
              defaultValue: "large",
              variantOptions: ["large"],
            },
          },
        },
        [
          layer("COMPONENT", "size=large", { x: 0, y: 0 }, [
            shape("track", 0.20000000298023224),
            shape("arc"),
          ]),
        ],
      ),
    );
    const { sheet, plugin } = await exportSheet({
      fileName: "Test",
      collections: COLLECTIONS,
      variables: VARIABLES,
      libraries: [{ key: "CKR", libraryName: "Fondations Canopée" }],
      nodes: [set],
      selection: [set],
    });
    expect(sheet.styles.default.track.stroke).toStrictEqual({
      token: "color/blue/700",
      opacity: 0.2,
    });
    expect(sheet.styles.default.arc.stroke).toStrictEqual({
      token: "color/blue/700",
    });
    expect(
      issuesFor(sheet, "raw-value").filter((i: MockData) =>
        /\.stroke$/.test(i.where),
      ),
    ).toStrictEqual([]);
    expect(sheet.tokens["color/blue/700"]).toBeDefined();
  });
  it("nested variant: the tree gives its variant values, the index the key of its set", async () => {
    const spinnerVariant = {
      id: "SP:1",
      type: "COMPONENT",
      name: "colorScheme=white, size=small",
      key: "KEY-SP-VARIANT",
      remote: false,
      parent: { type: "COMPONENT_SET", name: "Spinner", key: "KEY-SP-SET" },
    };
    const set = connect(
      layer(
        "COMPONENT_SET",
        "Chip",
        {
          id: "S:500",
          key: "KEY-CHIP",
          componentPropertyDefinitions: {
            size: {
              type: "VARIANT",
              defaultValue: "small",
              variantOptions: ["small"],
            },
          },
        },
        [
          layer("COMPONENT", "size=small", { x: 0, y: 0 }, [
            layer("INSTANCE", "spinner", { mainComponent: spinnerVariant }),
          ]),
        ],
      ),
    );
    const { sheet } = await exportSheet({
      fileName: "Test",
      collections: [],
      variables: [],
      nodes: [set],
      selection: [set],
    });
    expect(sheet.structure.trees[0].tree).toStrictEqual([
      {
        name: "spinner",
        type: "instance",
        component: "Spinner",
        values: { colorScheme: "white", size: "small" },
      },
    ]);
    expect(sheet.components.Spinner).toStrictEqual({
      library: "B2C",
      key: "KEY-SP-SET",
    });
    expect(sheet.structure.uses).toStrictEqual(["Spinner"]);
  });
  it("drawn layers and frames without auto-layout: no size issue on the drawing, no padding nor gap", async () => {
    const fixed = (w: number, h: number) => ({
      layoutSizingHorizontal: "FIXED",
      layoutSizingVertical: "FIXED",
      width: w,
      height: h,
    });
    const set = connect(
      layer(
        "COMPONENT_SET",
        "Spinner",
        {
          id: "S:300",
          key: "KEY-SPINNER",
          componentPropertyDefinitions: {
            size: {
              type: "VARIANT",
              defaultValue: "large",
              variantOptions: ["large"],
            },
          },
        },
        [
          layer(
            "COMPONENT",
            "size=large",
            {
              x: 0,
              y: 0,
              layoutMode: "NONE",
              paddingTop: 2,
              paddingRight: 1,
              paddingBottom: 2,
              paddingLeft: 1,
              itemSpacing: 10,
              ...fixed(40, 40),
            },
            [
              layer("GROUP", "content", { ...fixed(29, 29) }, [
                layer("ELLIPSE", "track", {
                  ...fixed(29, 29),
                  strokes: [solid(0, 0, 0.56)],
                  strokeWeight: 3,
                }),
                layer("VECTOR", "arc", {
                  ...fixed(29, 14.5),
                  strokes: [solid(0, 0, 0.56)],
                  strokeWeight: 3,
                }),
              ]),
              layer("FRAME", "box", { ...fixed(24, 24) }),
            ],
          ),
        ],
      ),
    );
    const { sheet } = await exportSheet({
      fileName: "Test",
      collections: [],
      variables: [],
      nodes: [set],
      selection: [set],
    });
    const root = sheet.styles.default.root;
    expect(root.padding).toBeUndefined();
    expect(root.gap).toBeUndefined();
    expect(sheet.styles.default.track.layout.width).toStrictEqual({ raw: 29 });
    const sizes = issuesFor(sheet, "raw-value")
      .map((i: MockData) => i.where)
      .filter((w: string) => /layout\.(width|height)$/.test(w))
      .sort();
    expect(sizes).toStrictEqual([
      "styles.box.layout.height",
      "styles.box.layout.width",
    ]);
  });
  it("a text that fits its content keeps an automatic size, even when it is hidden", async () => {
    const texte = (name: string, auto: string, extra: object) =>
      layer("TEXT", name, {
        characters: "0 %",
        autoRename: false,
        textStyleId: "S:1",
        textAutoResize: auto,
        layoutSizingHorizontal: "FIXED",
        layoutSizingVertical: "FIXED",
        width: 25,
        height: 20,
        ...extra,
      });
    const set = connect(
      layer(
        "COMPONENT_SET",
        "ProgressBar",
        {
          id: "S:310",
          key: "KEY-PROGRESS",
          componentPropertyDefinitions: {
            value: {
              type: "VARIANT",
              defaultValue: "0",
              variantOptions: ["0"],
            },
          },
        },
        [
          layer(
            "COMPONENT",
            "value=0",
            {
              x: 0,
              y: 0,
              layoutMode: "HORIZONTAL",
              layoutSizingHorizontal: "HUG",
              layoutSizingVertical: "HUG",
              width: 100,
              height: 20,
            },
            [
              // Hidden: Figma reports a fixed size, the text still fits its content.
              texte("percentage", "WIDTH_AND_HEIGHT", { visible: false }),
              // Fixed width, height from the text.
              texte("caption", "HEIGHT", { width: 80 }),
            ],
          ),
        ],
      ),
    );
    const { sheet } = await exportSheet({
      fileName: "Test",
      collections: [],
      variables: [],
      nodes: [set],
      selection: [set],
    });
    const styles = sheet.styles.default;
    expect(styles.percentage?.layout?.width).toBeUndefined();
    expect(styles.percentage?.layout?.height).toBeUndefined();
    expect(styles.caption.layout.width).toStrictEqual({ raw: 80 });
    expect(styles.caption.layout.height).toBeUndefined();
    const sizes = issuesFor(sheet, "raw-value")
      .map((i: MockData) => i.where)
      .filter((w: string) => /layout\.(width|height)$/.test(w));
    expect(sizes).toStrictEqual(["styles.caption.layout.width"]);
  });
  it("order of the properties: at equal rank, the position of the driven layer comes before the creation order", async () => {
    const v = layer("COMPONENT", "Toggle", { id: "T:2" }, [
      layer("FRAME", "left-icon", {
        componentPropertyReferences: { visible: "showLeftIcon#2:1" },
      }),
      layer("FRAME", "right-icon", {
        componentPropertyReferences: { visible: "showRightIcon#2:0" },
      }),
    ]);
    v.componentPropertyDefinitions = {
      "showRightIcon#2:0": { type: "BOOLEAN", defaultValue: false },
      "showLeftIcon#2:1": { type: "BOOLEAN", defaultValue: false },
    };
    connect(v);
    expect(
      plain(
        (await button()).plugin.__test
          .prepare(v)
          .props.map((p: MockData) => p.name),
      ),
    ).toStrictEqual(["showLeftIcon", "showRightIcon"]);
  });
});

// ------------------------------------------------------------ a component that deviates
describe("A component that deviates from the nomenclature", () => {
  for (const [name, expected] of [
    ["BadButton", 0],
    ["Bad Button v2", 1],
    ["AIBadge", 1],
    ["AiBadge", 0],
    ["_PaginationItem", 0],
    ["native/SelectList", 0],
  ]) {
    it(
      "composant : " + name + (expected ? " signalé" : " conforme"),
      async () => {
        const d = deviationsDocument();
        d.selection[0].name = name;
        const r = await exportSheet(d);
        expect(issuesFor(r.sheet, "component-name", "meta.name").length).toBe(
          expected,
        );
      },
    );
  }
  it("properties: camelCase, is, show, disabled, synonyms, values, state", async () => {
    const { sheet } = await deviations();
    const where = (rule: string, where: string) =>
      issuesFor(sheet, rule, where).length;
    expect(where("prop-name", "api.props.Size")).toBe(1);
    expect(where("prop-prefix", "api.props.isSelected")).toBe(1);
    expect(where("prop-boolean", "api.props.isSelected")).toBe(0);
    expect(where("prop-disabled", "api.props.disabled")).toBe(1);
    expect(where("prop-boolean", "api.props.hasIcon")).toBe(1);
    expect(where("prop-boolean", "api.props.showIcon")).toBe(0);
    expect(where("prop-synonym", "api.props.variant")).toBe(1);
    expect(where("prop-synonym", "api.props.mode")).toBe(1);
    expect(where("prop-value", "api.props.Size")).toBe(1);
    expect(where("prop-values", "api.props.state")).toBe(1);
    expect(
      issuesFor(sheet, "prop-values", "api.props.state")[0].message,
    ).toMatch(/disabled est une variante à part/);
    expect(where("prop-state", "api.props.mode")).toBe(1);
  });
  it("content property: the layer that fills it carries its name", async () => {
    expect(
      issuesFor(
        (await deviations()).sheet,
        "prop-layer",
        "structure.slots.text",
      ).length,
    ).toBe(1);
  });
  it("layers: default name, prefix, text named by its content, frames, casing, instance", async () => {
    const { sheet } = await deviations();
    const where = (rule: string, where: string) =>
      issuesFor(sheet, rule, where).length;
    expect(where("layer-default", "layer Frame 27")).toBe(1);
    expect(where("layer-prefix", "layer bad-button-label")).toBe(1);
    expect(where("layer-text", "layer Votre devis en 2 minutes")).toBe(1);
    expect(where("layer-frame", "layer label-and-icon")).toBe(1);
    expect(where("layer-case", "layer Left Icon")).toBe(1);
    expect(where("layer-instance", "layer account_balance")).toBe(1);
  });
  it("no deviation is reported as an error", async () => {
    expect(
      !(await deviations()).sheet.issues.some(
        (i: MockData) => i.level === "error",
      ),
    ).toBeTruthy();
  });
});

// ------------------------------------------------------------ the plugin, through messages
describe("The plugin, through messages", () => {
  it("opening: version, and selection brought back to the variant set", async () => {
    const { p } = await openPlugin();
    const init = p.messages.find((m: MockData) => m.type === "init");
    expect(init.version).toBe(p.__test.VERSION);
    const sel = p.messages
      .filter((m: MockData) => m.type === "selection")
      .pop();
    expect({
      name: sel.name,
      variants: sel.variants,
      properties: sel.properties,
    }).toStrictEqual({ name: "Button", variants: 2, properties: 6 });
    expect(sel.latestVersion, "never exported: no stored version").toBe(null);
  });
  it("after an export, the selection carries the last stored version", async () => {
    const { p, msg } = await generate();
    await p.send({ type: "record-export", id: msg.id });
    await p.send({ type: "ui-ready" });
    const sel = p.messages
      .filter((m: MockData) => m.type === "selection")
      .pop();
    expect(sel.latestVersion).toBe("1.0.0");
  });
  it("check: returns the nomenclature issues, not the raw values", async () => {
    const { p } = await openPlugin();
    await p.send({ type: "check" });
    const c = p.lastMessage();
    expect(c.type).toBe("check-result");
    expect(
      c.issues.every((i: MockData) =>
        /^(prop|layer|component|text)-/.test(i.rule),
      ),
    ).toBeTruthy();
  });
  it("generation: the JSON, with its version and that of the tokens, and the file name in lowercase", async () => {
    const { sheet } = await button();
    const { msg } = await generate();
    expect(msg.type).toBe("sheet");
    expect(msg.file).toBe("button.json");
    expect(msg.changelogFile).toBe("button-changelog.md");
    expect(msg.json).toBe(withVersions(sheet, "1.0.0", "2.1.0", "2.1.0"));
  });
  it("file name: lowercase, without path separator", async () => {
    const { fileName, changelogName } = (await button()).plugin.__test;
    expect(changelogName("Retour/Button")).toBe("button-changelog.md");
    expect(changelogName("native/SelectList")).toBe(
      "native-selectlist-changelog.md",
    );
    expect(fileName("InputText")).toBe("inputtext.json");
    expect(fileName("native/SelectList")).toBe("native-selectlist.json");
  });
  it("nothing selected: error message, no exception", async () => {
    const { doc, p } = await openPlugin();
    doc.selection.length = 0;
    await p.send({ type: "generate" });
    expect(p.lastMessage().type).toBe("error");
  });
});

// ------------------------------------------------------------ the À corriger list
describe("The À corriger list", () => {
  it("readableLocation: nomenclature, styles, layers and variables", async () => {
    const { readableLocation } = (await button()).plugin.__test;
    expect(readableLocation("meta.name")).toBe("Nom du composant");
    expect(readableLocation("api.props.isSelected")).toBe(
      "Propriété isSelected",
    );
    expect(readableLocation("structure.slots.label")).toBe("Propriété label");
    expect(readableLocation("layer Frame 27")).toBe("Calque Frame 27");
    expect(readableLocation("tokens.color/blue/700")).toBe(
      "Variable color/blue/700",
    );
    expect(readableLocation("styles.root.layout.minWidth")).toBe(
      "Racine, largeur minimale",
    );
    expect(readableLocation("styles.left-icon.layout.height")).toBe(
      "left-icon, hauteur",
    );
    expect(readableLocation("styles.left-icon/vector.background")).toBe(
      "Vecteur de left-icon, fond",
    );
    expect(readableLocation("styles.root.padding.top")).toBe(
      "Racine, marges intérieures haut",
    );
    expect(readableLocation("styles.label.textColor")).toBe(
      "label, couleur du texte",
    );
    expect(readableLocation("styles.caption.typography")).toBe("caption, typo");
    expect(readableLocation("autre chose")).toBe("autre chose");
  });
  it("location: the raw width of the icon carries the ids of the icons, in each variant", async () => {
    const detail = await buttonDetail();
    const locationsOf = (where: string) =>
      plain(
        detail.locations[
          detail.sheet.issues.findIndex((i: MockData) => i.where === where)
        ],
      );
    const l = locationsOf("styles.left-icon.layout.width");
    expect(plain(l.ids).sort()).toStrictEqual([
      "LI:state=default, hierarchy=primary",
      "LI:state=hover, hierarchy=primary",
    ]);
    expect(l.variants).toBe(2);
    expect(
      [...locationsOf("styles.root.padding.top").ids].sort(),
    ).toStrictEqual([
      "V:state=default, hierarchy=primary",
      "V:state=hover, hierarchy=primary",
    ]);
  });
  it("location: a text without a style, an issue specific to a variant, the variables without a node", async () => {
    const detail = await buttonDetail();
    const locationsOf = (where: string) =>
      plain(
        detail.locations[
          detail.sheet.issues.findIndex((i: MockData) => i.where === where)
        ],
      );
    expect([...locationsOf("styles.caption").ids].sort()).toStrictEqual([
      "CA:state=default, hierarchy=primary",
      "CA:state=hover, hierarchy=primary",
    ]);
    expect(locationsOf("styles.root.stroke")).toStrictEqual({
      ids: ["V:state=hover, hierarchy=primary"],
      variants: 1,
    });
    expect(locationsOf("tokens.color/blue/700")).toStrictEqual({
      ids: [],
      variants: 0,
    });
    expect(locationsOf("structure.slots.leftIcon")).toStrictEqual({
      ids: ["S:100"],
      variants: 0,
    });
  });
  it("location: nomenclature, the component or all the layers of that name", async () => {
    const detail = await deviationsDetail();
    const i = (where: string) =>
      plain(
        detail.locations[
          detail.sheet.issues.findIndex((x: MockData) => x.where === where)
        ],
      );
    expect(i("layer Frame 27")).toStrictEqual({ ids: ["F:27"], variants: 1 });
    expect(i("api.props.Size")).toStrictEqual({ ids: ["S:200"], variants: 0 });
  });
  it("the serialized JSON contains no ids, no labels, no date", async () => {
    const { plugin, sheet, text } = await button();
    const detail = await buttonDetail();
    expect(!/"(ids|location|variantes_touchees)"/.test(text)).toBeTruthy();
    expect(!text.includes("LI:state")).toBeTruthy();
    expect(plugin.__test.serialize(detail.sheet)).toBe(text);
    for (const i of sheet.issues)
      expect(
        Object.keys(i).filter((k) => k === "ids" || k === "location"),
      ).toStrictEqual([]);
  });
  it("check: each issue has its readable label and its ids", async () => {
    const { p } = await openPlugin();
    await p.send({ type: "check" });
    for (const i of p.lastMessage().issues) {
      expect(typeof i.location).toBe("string");
      expect(Array.isArray(i.ids)).toBeTruthy();
    }
  });
  it("generation: readable issues, summary, no changes at the first export", async () => {
    const { sheet } = await button();
    const { msg } = await generate();
    const i = msg.issues.find(
      (x: MockData) => x.where === "styles.left-icon.layout.width",
    );
    expect(i.location).toBe("left-icon, largeur");
    expect(i.ids.length).toBe(2);
    expect(i.variants).toBe(2);
    expect(msg.json).toBe(withVersions(sheet, "1.0.0", "2.1.0", "2.1.0"));
    expect(msg.changes).toBe(null);
    expect(plain(msg.summary)).toStrictEqual({
      variants: 2,
      properties: 6,
      variables: 5,
      textStylesCount: 1,
      overrides: 1,
      kb: msg.summary.kb,
    });
    expect(msg.summary.kb >= 1).toBeTruthy();
  });
  it("summary of real Button: variants, overrides, weight in KB", async () => {
    const { summarize } = (await button()).plugin.__test;
    const raw = fs.readFileSync(BUTTON_03, "utf8");
    const r = summarize(JSON.parse(raw), raw);
    expect(r.variants).toBe(50);
    expect(r.overrides).toBe(27);
    expect(r.kb).toBe(Math.round(Buffer.byteLength(raw) / 1024));
  });
});

// ------------------------------------------------------------ the selection from an issue
describe("The selection from an issue", () => {
  const iconsOf = (msg: MockData) =>
    msg.issues.find(
      (x: MockData) => x.where === "styles.left-icon.layout.width",
    ).ids;

  it("select: the nodes are selected and brought on screen", async () => {
    const { p, msg } = await generate();
    const icons = iconsOf(msg);
    await p.send({ type: "select", ids: icons, id: "S:100" });
    expect(
      p.figma.currentPage.selection.map((n: MockData) => n.id),
    ).toStrictEqual(icons);
    expect(p.selections.length).toBe(1);
  });
  it("the name sent to the interface is that of the JSON, without the working copy prefix", async () => {
    const doc = buttonDocument();
    const variantSet = doc.selection[0];
    variantSet.name = "Test/Button";
    const { p } = await openPlugin(doc);
    const sel = p.messages
      .filter((m: MockData) => m.type === "selection")
      .pop();
    expect(sel.name).toBe("Button");
    expect(p.__test.withoutCopyPrefix("Test/Button")).toBe("Button");
  });
  it("a layer selected in the component keeps the same component", async () => {
    const { p, msg } = await generate();
    await p.send({ type: "select", ids: iconsOf(msg), id: "S:100" });
    await p.send({ type: "ui-ready" });
    const sel = p.messages
      .filter((m: MockData) => m.type === "selection")
      .pop();
    expect(sel.id).toBe("S:100");
    expect(sel.name).toBe("Button");
  });
  it("without a click on an issue, a nested instance keeps its main component", async () => {
    const { doc, p, msg } = await generate();
    const icons = iconsOf(msg);
    await p.send({ type: "select", ids: icons, id: "S:100" });
    await p.send({ type: "ui-ready" });
    // leave the button, then come back by directly selecting an icon
    p.figma.currentPage.selection = [doc.nodes[0]];
    await p.send({ type: "ui-ready" });
    p.figma.currentPage.selection = [await p.figma.getNodeByIdAsync(icons[0])];
    await p.send({ type: "ui-ready" });
    const sel = p.messages
      .filter((m: MockData) => m.type === "selection")
      .pop();
    expect(sel.id).not.toBe("S:100");
  });
  it("select: vanished nodes give a message, not an exception", async () => {
    const { p } = await openPlugin();
    await p.send({ type: "select", ids: ["absent:1"] });
    expect(p.lastMessage().type).toBe("error");
  });
});

// ------------------------------------------------------------ since the last export
describe("Since the last export", () => {
  // a copied export: generated, then stored for the component
  const exportStored = async () => {
    const { doc, p } = await openPlugin();
    await p.send({ type: "generate" });
    await p.send({ type: "record-export", id: "S:100" });
    return { doc, p };
  };

  it("nothing is stored before a copy, nor for another component", async () => {
    const { doc, p } = await generate();
    expect(
      doc.nodes[1].getSharedPluginData("canopee_sheets", "export"),
      "stored before any copy",
    ).toBe("");
    await p.send({ type: "record-export", id: "other:1" });
    expect(
      doc.nodes[1].getSharedPluginData("canopee_sheets", "export"),
      "stored for another component",
    ).toBe("");
  });
  it("an export leaves no JSON on the machine", async () => {
    const { p } = await exportStored();
    expect(
      Object.keys(p.clientStorage),
      "the client storage stays empty",
    ).toStrictEqual([]);
  });
  it("same component exported again: no change, and no date", async () => {
    const { p } = await exportStored();
    await p.send({ type: "generate" });
    expect(plain(p.lastMessage().changes)).toStrictEqual({ sentences: [] });
  });
  it("without a shared base, there is nothing to compare, even with an old export kept on the machine", async () => {
    const doc = buttonDocument();
    doc.clientStorage = {
      "last-export:KEY-BUTTON": {
        json: "{}",
        date: "2026-10-01T00:00:00.000Z",
      },
    };
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    expect(p.lastMessage().changes).toBe(null);
  });
  it("a modified default text shows up in the changes", async () => {
    const { doc, p } = await exportStored();
    doc.nodes[1].componentPropertyDefinitions["label#1:1"].defaultValue =
      "Libellé";
    await p.send({ type: "generate" });
    expect(plain(p.lastMessage().changes.sentences)).toStrictEqual([
      "Slot label, texte par défaut : Label → Libellé",
    ]);
  });
});

// ------------------------------------------------------------ the comparison of two sheets
describe("The comparison of two sheets", () => {
  it("Button 0.2 against 0.3: exactly the known changes, and nothing else", async () => {
    const { compareSheets } = (await button()).plugin.__test;
    expect(plain(compareSheets(real02(), real03()))).toStrictEqual([
      "32 variantes déplacées sur le canevas",
      {
        title: "Toutes les variantes",
        lines: [
          "left-icon, largeur : 24 en brut → size/24",
          "left-icon, hauteur : 24 en brut → size/24",
          "right-icon, largeur : 24 en brut → size/24",
          "right-icon, hauteur : 24 en brut → size/24",
        ],
      },
      {
        title: "state=focus, colorScheme=business",
        lines: ["Fond : color/orange/600 → color/orange/700"],
      },
      "Variables ajoutées : size/24",
    ]);
  });
  it("a sheet compared with itself: no change", async () => {
    const { compareSheets } = (await button()).plugin.__test;
    expect(plain(compareSheets(real03(), real03()))).toStrictEqual([]);
    expect(plain(compareSheets(real02(), real02()))).toStrictEqual([]);
  });
  it("properties reordered in the panel: a single change", async () => {
    const { compareSheets } = (await button()).plugin.__test;
    const b = plain(real03());
    const { showRightIcon, showLeftIcon, _theme } = b.api.props;
    delete b.api.props.showRightIcon;
    delete b.api.props.showLeftIcon;
    delete b.api.props._theme;
    Object.assign(b.api.props, { showLeftIcon, showRightIcon, _theme });
    expect(plain(compareSheets(real03(), b))).toStrictEqual([
      "Ordre des propriétés modifié",
    ]);
  });
  it("properties, variants, structure and issues", async () => {
    const { compareSheets } = (await button()).plugin.__test;
    const b = plain(real03());
    b.api.props.state.enum = b.api.props.state.enum.filter(
      (v: string) => v !== "press",
    );
    b.api.props.state.default = "hover";
    b.api.props.nouvelle = { type: "boolean", default: false };
    delete b.api.props.disabled;
    b.variants = b.variants.slice(1);
    b.structure.trees[0].tree.pop();
    b.issues = [];
    const r = compareSheets(real03(), b);
    expect(r.includes("Propriété ajoutée : nouvelle")).toBeTruthy();
    expect(r.includes("Propriété retirée : disabled")).toBeTruthy();
    expect(
      r.includes("Propriété state, valeurs retirées : press"),
    ).toBeTruthy();
    expect(
      r.includes("Propriété state, valeur par défaut : default → hover"),
    ).toBeTruthy();
    expect(
      r.some((x: string) =>
        /^Variante retirée : state=default, disabled=false/.test(x),
      ),
    ).toBeTruthy();
    expect(r.includes("Structure des calques modifiée")).toBeTruthy();
    expect(r.includes("Défauts : 1 → 0")).toBeTruthy();
  });
  it("paddings grouped, without « Racine », and the size of a stretched absolute layer ignored", async () => {
    const { compareSheets } = (await button()).plugin.__test;
    const variant = (size: string, theme: string) => ({
      values: { state: "focus", size: size, _theme: theme },
      position: [0, 0],
    });
    const pad = (h: string, v: string) => ({
      top: { token: v },
      right: { token: h },
      bottom: { token: v },
      left: { token: h },
    });
    const ring = (w: number) => ({
      layout: {
        absolute: true,
        x: -5,
        y: -5,
        constraints: { horizontal: "stretch", vertical: "stretch" },
        sizingH: "fixed",
        width: { raw: w },
      },
    });
    const sheet = (pp: MockData, pc: MockData, wp: number, wc: number) => ({
      variants: [
        variant("medium", "prospect"),
        variant("medium", "client"),
        variant("large", "prospect"),
        variant("large", "client"),
      ],
      styles: {
        default: {
          when: { state: "focus", size: "large", _theme: "prospect" },
          root: { padding: pad("spacing/24", "spacing/12") },
          "focus-ring": ring(101),
        },
        overrides: [
          {
            when: { size: "medium", _theme: "prospect" },
            styles: { root: { padding: pp }, "focus-ring": ring(wp) },
          },
          {
            when: { size: "medium", _theme: "client" },
            styles: { root: { padding: pc }, "focus-ring": ring(wc) },
          },
        ],
      },
    });
    const before = sheet(
      pad("spacing/24", "spacing/12"),
      pad("spacing/16", "spacing/16"),
      101,
      85,
    );
    const after = sheet(
      pad("spacing/16", "spacing/12"),
      pad("spacing/12", "spacing/12"),
      85,
      77,
    );
    expect(plain(compareSheets(before, after))).toStrictEqual([
      {
        title: "size=medium, _theme=prospect",
        lines: ["Marges horizontales : spacing/24 → spacing/16"],
      },
      {
        title: "size=medium, _theme=client",
        lines: ["Marges, sur les quatre côtés : spacing/16 → spacing/12"],
      },
    ]);
  });
  it("beyond 20 sentences: the first 20, then the remaining count", async () => {
    const { compareSheets } = (await button()).plugin.__test;
    const fa: MockData = { structure: { slots: {} } };
    const fb: MockData = { structure: { slots: {} } };
    for (let k = 0; k < 25; k++) {
      fa.structure.slots["s" + k] = { default: { text: "a" } };
      fb.structure.slots["s" + k] = { default: { text: "b" } };
    }
    const r = compareSheets(fa, fb);
    expect(r.length).toBe(21);
    expect(r[20]).toBe("et 5 autres changements");
  });
});

// ------------------------------------------------------------ the window
describe("The window", () => {
  // the size chosen by hand, then the useful measures
  const inManual = async () => {
    const p = createFakePlugin(buttonDocument());
    await p.send({ type: "resize-manual", width: 200, height: 5000 });
    return p;
  };

  it("automatic height bounded between 320 and 760, width 440", async () => {
    const p = createFakePlugin(buttonDocument());
    await p.send({ type: "resize", height: 2000 });
    await p.send({ type: "resize", height: 100 });
    expect(p.resizes).toStrictEqual([
      [440, 760],
      [440, 320],
    ]);
  });
  it("manual size bounded, applied and stored under the key size", async () => {
    const p = await inManual();
    expect(p.resizes[p.resizes.length - 1]).toStrictEqual([320, 1200]);
    expect(plain(p.clientStorage.size)).toStrictEqual({
      width: 320,
      height: 1200,
    });
  });
  it("automatic height ignored as long as the size is manual", async () => {
    const p = await inManual();
    const before = p.resizes.length;
    await p.send({ type: "resize", height: 500 });
    expect(p.resizes.length).toBe(before);
  });
  it("back to the automatic size: preference deleted, width 440, new height requested", async () => {
    const p = await inManual();
    const before = p.messages.length;
    await p.send({ type: "auto-size" });
    expect(p.clientStorage.size).toBe(undefined);
    expect(p.resizes[p.resizes.length - 1]).toStrictEqual([440, 1200]);
    expect(
      p.messages
        .slice(before)
        .some((m: MockData) => m.type === "recompute-height"),
    ).toBeTruthy();
  });
  it("automatic height resumed after auto-size", async () => {
    const p = await inManual();
    await p.send({ type: "auto-size" });
    const before = p.resizes.length;
    await p.send({ type: "resize", height: 500 });
    expect(p.resizes.length).toBe(before + 1);
    expect(p.resizes[p.resizes.length - 1]).toStrictEqual([440, 500]);
  });
  it("stored size read again at opening, bounded, without touching the stored exports", async () => {
    const pr = createFakePlugin(
      Object.assign(buttonDocument(), {
        clientStorage: {
          size: { width: 550, height: 250 },
          "last-export:K": { json: "{}", date: "2026-10-01T00:00:00.000Z" },
        },
      }),
    );
    await new Promise((r) => setTimeout(r, 0));
    expect(pr.resizes).toStrictEqual([[550, 300]]);
    expect(pr.clientStorage["last-export:K"].json).toBe("{}");
  });
});

// ------------------------------------------------------------ the interface
describe("The interface", () => {
  const html = () =>
    fs.readFileSync(path.join(PLUGIN, "dist", "ui.html"), "utf8");
  // The page without its layout: one space between words, none around the tags. The checks on the
  // markup and the style do not depend on how the sources are formatted.
  const squash = (text: string) =>
    text.replace(/\s+/g, " ").replace(/ ?([<>]) ?/g, "$1");
  it("the script of ui.html compiles", () => {
    const m = html().match(/<script>([\s\S]*)<\/script>/);
    expect(m, "script absent").toBeTruthy();
    new vm.Script(m![1]);
  });
  it("escapeHtml also protects quotes, since it fills attributes", () => {
    const m = html().match(/(?:const|var|let) escapeHtml = .*/);
    expect(m, "escapeHtml absent").toBeTruthy();
    const escapeHtml = new Function(m![0] + "; return escapeHtml")();
    expect(escapeHtml("a & <b> \"c\" 'd'")).toBe(
      "a &amp; &lt;b&gt; &quot;c&quot; &#39;d&#39;",
    );
  });

  // A fake DOM: one element per id of the HTML, with what the script reads and writes.
  function fakeInterface(onSend?: MockData): MockData {
    const source = html();
    const elements: Record<string, MockData> = {};
    const sent: MockData[] = [];
    const selection = { target: null };
    const downloads: MockData[] = [];
    const copies: MockData[] = [];
    const makeElement = (id: string, attrs: string): MockData => {
      const classes = new Set(
        ((/class="([^"]*)"/.exec(attrs) || [])[1] || "")
          .split(" ")
          .filter(Boolean),
      );
      const attributes = new Set();
      if (
        /\bhidden\b/.test(
          attrs.replace(/(class|title|aria-label|d|points)="[^"]*"/g, ""),
        )
      )
        attributes.add("hidden");
      let text = "";
      let markup = "";
      const el = {
        id,
        checked: false,
        disabled: false,
        value: "",
        title: "",
        tabIndex: 0,
        onclick: null,
        onchange: null,
        onkeydown: null,
        dataset: {},
        style: {},
        offsetHeight: 0,
        get hidden() {
          return attributes.has("hidden");
        },
        set hidden(v) {
          if (v) attributes.add("hidden");
          else attributes.delete("hidden");
        },
        get textContent() {
          return text;
        },
        set textContent(v) {
          text = String(v);
          markup = "";
        },
        get innerHTML() {
          return markup || text;
        },
        set innerHTML(v) {
          markup = String(v);
          text = "";
        },
        classList: {
          contains: (c: string) => classes.has(c),
          add: (c: string) => classes.add(c),
          remove: (c: string) => classes.delete(c),
          toggle: (c: string, force?: boolean) => {
            if (force === undefined ? !classes.has(c) : force) classes.add(c);
            else classes.delete(c);
          },
        },
        setAttribute(n: string, v: MockData) {
          if (n === "hidden") this.hidden = true;
        },
        toggleAttribute(n: string, force: boolean) {
          if (n === "hidden") this.hidden = force;
        },
        addEventListener() {},
        setPointerCapture() {},
        releasePointerCapture() {},
        hasPointerCapture: () => false,
        focus() {},
        select() {},
        closest: () => null,
      };
      return el;
    };
    for (const m of source.matchAll(/<(\w+)([^>]*?)\bid="([^"]+)"([^>]*)>/g))
      elements[m[3]] = makeElement(m[3], m[2] + " " + m[4]);
    const context: MockData = {
      document: {
        getElementById: (id: string) => elements[id],
        body: {
          classList: { add() {}, remove() {} },
          appendChild() {},
          removeChild() {},
        },
        createElement: () => {
          const a = makeElement("a", "");
          a.click = () => downloads.push({ name: a.download, href: a.href });
          return a;
        },
        execCommand: () => false,
        createRange: () => ({
          selectNodeContents(this: MockData, el: MockData) {
            this.el = el;
          },
        }),
        getSelection: () => ({
          removeAllRanges() {
            selection.target = null;
          },
          addRange(r: MockData) {
            selection.target = r.el;
          },
        }),
      },
      parent: {
        postMessage: (m: MockData) => {
          sent.push(m.pluginMessage);
          if (onSend) onSend(m.pluginMessage);
        },
      },
      navigator: {
        clipboard: {
          writeText: async (t: MockData) => {
            copies.push(t);
          },
        },
      },
      URL: {
        createObjectURL: (b: MockData) => "blob:" + b.size + ":" + b.type,
        revokeObjectURL() {},
      },
      Blob,
      Date,
      setTimeout,
      console,
    };
    vm.createContext(context);
    new vm.Script(source.match(/<script>([\s\S]*)<\/script>/)![1]).runInContext(
      context,
    );
    const receive = (m: MockData) =>
      context.onmessage({ data: { pluginMessage: m } });
    return {
      el: elements,
      sent,
      receive,
      source: squash(source),
      selection,
      downloads,
      copies,
    };
  }
  const selection = {
    type: "selection",
    id: "1:2",
    name: "Button",
    variants: 60,
    properties: 8,
  };
  const versionOf = (v: MockData) =>
    Object.assign(
      {
        first: false,
        none: false,
        current: "1.0.0",
        version: "1.1.0",
        level: "minor",
        detected: "minor",
        tokensVersion: "2.0.0",
        tokensUnpublished: 0,
        next: "1.1.0",
      },
      v,
    );
  const answers = (ui: MockData, answer: string) => {
    ui.el["delivered-" + answer].checked = true;
    ui.el["delivered-" + answer].onchange();
  };
  // The fake DOM does not read the data-* attributes, the test gives the tab name itself.
  const openTab = (ui: MockData, name: string) => {
    ui.el["tab-" + name].dataset.tab = name;
    ui.el.tabs.onclick({
      target: { closest: () => ui.el["tab-" + name] },
    });
  };
  const sheetWith = (v: MockData) => ({
    type: "sheet",
    id: "1:2",
    json: "{}",
    file: "button.json",
    changelogFile: "button-changelog.md",
    version: versionOf(v),
    summary: { variables: 1, overrides: 2, kb: 3 },
    changes: {
      sentences: ["Une propriété a été ajoutée", "Une valeur a changé"],
    },
    issues: [],
    accepted: 0,
  });
  const generated = (v: MockData) => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(sheetWith(v));
    return ui;
  };
  const ISSUE = {
    level: "warning",
    rule: "raw-value",
    where: "styles.a.gap",
    message: "Valeur brute.",
    ids: [],
  };

  it("there is no longer a header or a Version block", () => {
    const { source } = fakeInterface();
    expect(
      !/<header|class="header"|<h1|id="version-block"|version-line|version-rest|version-changes|NB_PHRASES/.test(
        source,
      ),
    ).toBeTruthy();
    expect(
      source.indexOf('id="card"') < source.indexOf('id="tabs"'),
      "the component line is above the tabs",
    ).toBeTruthy();
    expect(
      !/id="actions"[\s\S]*id="(overhaul|sheet-md|tokens-value)"[\s\S]*id="handle"/.test(
        source,
      ),
      "the checkboxes and the tokens line are no longer in the buttons area",
    ).toBeTruthy();
  });
  it("the text of the JSON takes the free height of the window, without a handle of its own", () => {
    const { source } = fakeInterface();
    expect(source).toMatch(
      /#content, #panel-json, #json-content \{ flex: 1 0 auto; display: flex; flex-direction: column; \}/,
    );
    expect(source).toMatch(/#json \{[^}]*flex: 1 0 160px;[^}]*overflow: auto;/);
    expect(source).not.toMatch(/<textarea|resize: vertical/);
  });
  it("the automatic height is measured without the stretching of the JSON", () => {
    const { source } = fakeInterface();
    expect(source).toMatch(
      /body\.measuring #content, body\.measuring #panel-json, body\.measuring #json-content, body\.measuring #json \{ flex-grow: 0; \}/,
    );
    expect(source).toMatch(
      /classList\.add\(['"]measuring['"]\)[\s\S]*offsetHeight[\s\S]*classList\.remove\(['"]measuring['"]\)[\s\S]*type: ['"]resize['"]/,
    );
  });
  it("the plugin version is in the JSON tab, under the summary", () => {
    const ui = fakeInterface();
    expect(ui.source).toMatch(
      /<div class="panel" id="panel-json"[\s\S]*id="summary"[\s\S]*<p class="help" id="plugin-version">[\s\S]*<pre id="json"/,
    );
    ui.receive({ type: "init", version: "0.4.3", format: "0.4" });
    expect(ui.el["plugin-version"].textContent).toBe(
      "Plugin 0.4.3, format 0.4",
    );
  });
  it("the card: tile background, 8 px radius, 16 px margin, above the tabs", () => {
    const { source } = fakeInterface();
    expect(source).toMatch(
      /#card \{ padding: 16px; border-radius: 8px; background: var\(--tile-background\); \}/,
    );
    // after the generation: the version next to the name, in brand blue, and the design tokens as a pill below
    expect(source).toMatch(
      /\.name-version \{ font-size: 16px; line-height: 20px; font-weight: 700; color: var\(--brand-text\); \}/,
    );
    expect(source).toMatch(
      /\.pills \{ display: flex; flex-wrap: wrap; gap: 4px; margin-top: 12px; \}/,
    );
    expect(source).not.toMatch(/class="tile-label"|\.tiles \{/);
    expect(source).toMatch(
      /\.divider \{ height: 1px; margin: 10px 0; background: var\(--figma-color-border, #e6e6e6\); \}/,
    );
    expect(source).toMatch(
      /id="name"[\s\S]*id="version-tile"[\s\S]*id="tag"[\s\S]*id="counters"[\s\S]*id="regenerate"[\s\S]*id="tiles"[\s\S]*id="tokens-tile"[\s\S]*id="divider"[\s\S]*id="checkboxes"/,
    );
  });
  it("nothing selected: the invitation in the center, without a card, without tabs or buttons", () => {
    const ui = fakeInterface();
    expect(
      ui.el.actions.hidden,
      "no disabled button before the first message",
    ).toBe(true);
    ui.receive({ type: "selection", id: null, name: null });
    expect(ui.el.empty.hidden).toBe(false);
    expect(ui.el.card.hidden).toBe(true);
    expect(ui.el.tabs.hidden).toBe(true);
    expect(ui.el.actions.hidden).toBe(true);
    expect(ui.source).toMatch(
      /<p class="empty-title">Aucun composant sélectionné<\/p>/,
    );
    expect(ui.source).toMatch(
      /<p class="help">Sélectionner dans Figma un composant, son ensemble de variantes ou une de ses instances\.<\/p>/,
    );
    expect(ui.source).toMatch(
      /\.empty \{ flex: 1 0 auto;[^}]*justify-content: center;/,
    );
  });
  it("nothing selected: an error still shows, without the buttons", () => {
    const ui = fakeInterface();
    ui.receive({ type: "selection", id: null, name: null });
    ui.receive({
      type: "error",
      message: "Sélectionner un composant, ou un ensemble de variantes.",
    });
    expect(ui.el.actions.hidden).toBe(false);
    expect(ui.el.error.hidden).toBe(false);
    expect(ui.el.buttons.hidden).toBe(true);
  });
  it("a selection makes the card and the buttons appear", () => {
    const ui = fakeInterface();
    ui.receive({ type: "selection", id: null, name: null });
    ui.receive(selection);
    expect(ui.el.empty.hidden).toBe(true);
    expect(ui.el.card.hidden).toBe(false);
    expect(ui.el.actions.hidden).toBe(false);
    expect(ui.el.buttons.hidden).toBe(false);
    expect(ui.el.generate.disabled).toBe(false);
  });
  it("before the generation, the card gives the name, then the counters as pills on their own line, on the left", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    expect(ui.el.name.textContent).toBe("Button");
    expect(ui.el.tag.innerHTML).toBe("");
    expect(ui.el.counters.hidden).toBe(false);
    expect(ui.el.counters.innerHTML).toBe(
      '<span class="pill"><b>60</b> variantes</span><span class="pill"><b>8</b> propriétés</span><span class="pill pill-neutral">jamais exporté</span>',
    );
    expect(ui.el.tiles.hidden).toBe(true);
    expect(ui.el.divider.hidden).toBe(true);
    expect(ui.el.checkboxes.hidden).toBe(true);
    expect(ui.source).toMatch(/\.name-row \.counters \{[^}]*flex-basis: 100%;/);
    expect(ui.source).not.toMatch(
      /\.name-row \.counters \{[^}]*margin-left: auto;/,
    );
    expect(ui.source).toMatch(
      /\.pill \{[^}]*background: var\(--figma-color-bg, #fff\);[^}]*font-size: 12px;/,
    );
    expect(ui.source).toMatch(/\.pill b \{ color: var\(--brand-text\); \}/);
  });
  it("opened from an instance: a gray pill says so", () => {
    const ui = fakeInterface();
    ui.receive(Object.assign({}, selection, { viaInstance: true }));
    expect(ui.el.counters.innerHTML).toMatch(
      /<span class="pill pill-neutral">depuis une instance<\/span>$/,
    );
  });
  it("after the generation, the name is alone, the tag follows it, only the Version and Design tokens tiles remain", () => {
    const ui = generated({});
    expect(ui.el.name.textContent).toBe("Button");
    expect(ui.el.tag.innerHTML).toBe(
      '<span class="tag tag-modified">MINEURE</span>',
    );
    expect(ui.el["version-tile"].hidden).toBe(false);
    expect(ui.el["tokens-tile"].hidden).toBe(false);
    expect(ui.el.tiles.hidden).toBe(false);
    expect(ui.el.counters.hidden).toBe(true);
    answers(ui, "yes");
    expect(ui.el["version-value"].textContent).toBe("1.1.0");
    expect(ui.el["generate-label"].textContent).toBe("Télécharger le JSON");
  });
  it("Changements tab: one group per variants, bold title, and the counter counts the lines", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(
      Object.assign(sheetWith({}), {
        changes: {
          sentences: [
            {
              title: "size=medium, _theme=prospect",
              lines: ["Marges horizontales : spacing/24 → spacing/16"],
            },
            {
              title: "size=medium, _theme=client",
              lines: [
                "Marges, sur les quatre côtés : spacing/16 → spacing/12",
                "Fond : a → b",
              ],
            },
          ],
        },
      }),
    );
    expect(ui.el["counter-changes"].textContent).toBe("3");
    expect(ui.el.changes.innerHTML).toBe(
      '<p class="help">Depuis le dernier export :</p><ul class="help">' +
        '<li><span class="group">size=medium, _theme=prospect</span><ul><li>Marges horizontales : spacing/24 → spacing/16</li></ul></li>' +
        '<li><span class="group">size=medium, _theme=client</span><ul><li>Marges, sur les quatre côtés : spacing/16 → spacing/12</li><li>Fond : a → b</li></ul></li></ul>',
    );
  });
  it("JSON changed: the version question is asked, and nothing is downloaded or copied without an answer", () => {
    const ui = generated({});
    expect(ui.el.question.hidden).toBe(false);
    expect(ui.el.question.classList.contains("to-answer")).toBe(true);
    expect(ui.el["question-title"].textContent).toBe(
      "La version 1.0.0 a-t-elle été publiée dans la librairie Figma ?",
    );
    expect(ui.el["delivered-yes-label"].textContent).toBe(
      "Oui, passer en 1.1.0",
    );
    expect(ui.el["delivered-no-label"].textContent).toBe("Non, garder 1.0.0");
    expect(ui.el["version-value"].textContent).toBe("à choisir");
    expect(ui.el["version-tile"].classList.contains("to-choose")).toBe(true);
    expect(ui.source).toMatch(
      /<div class="answers">\s*<label class="checkbox"><input type="radio" name="delivered" id="delivered-yes" ?\/?>[\s\S]*?id="delivered-no"[\s\S]*?<\/div>/,
    );
    expect(ui.el.generate.disabled).toBe(true);
    expect(ui.el["generate-label"].textContent).toBe("Répondre à la question");
    expect(ui.el.copy.disabled).toBe(true);
    answers(ui, "yes");
    expect(ui.el["version-tile"].classList.contains("to-choose")).toBe(false);
    expect(ui.el.question.classList.contains("to-answer")).toBe(false);
    expect(ui.el.generate.disabled).toBe(false);
    expect(ui.el.copy.disabled).toBe(false);
    expect(ui.source).toMatch(
      /\.question\.to-answer \{ box-shadow: inset 0 0 0 2px var\(--brand-text\); \}/,
    );
  });
  it("the question is not asked at the first version, nor when nothing changed", () => {
    for (const v of [
      {
        version: "1.0.0",
        level: null,
        detected: null,
        first: true,
        current: null,
        next: null,
      },
      { version: "1.0.0", level: null, detected: null, none: true, next: null },
    ]) {
      const ui = generated(v);
      expect(ui.el["question-delivered"].hidden).toBe(true);
      expect(ui.el.generate.disabled).toBe(false);
      expect(ui.el["version-value"].textContent).toBe("1.0.0");
    }
  });
  it("Non, garder: the plugin keeps the version, Refonte complète is unchecked, and the tag says VERSION GARDÉE", () => {
    const ui = generated({});
    answers(ui, "yes");
    ui.el.overhaul.checked = true;
    ui.el.overhaul.onchange();
    answers(ui, "no");
    expect(ui.el.overhaul.checked).toBe(false);
    expect(ui.el["checkbox-overhaul"].hidden).toBe(true);
    expect(
      plain(ui.sent.filter((m: MockData) => m.type === "choose-version").pop()),
    ).toStrictEqual({
      type: "choose-version",
      id: "1:2",
      keep: true,
      overhaul: false,
      sheetMd: false,
    });
    ui.receive({
      type: "version",
      id: "1:2",
      json: "{}",
      version: versionOf({ version: "1.0.0", level: null, kept: true }),
    });
    expect(ui.el.tag.innerHTML).toBe(
      '<span class="tag tag-neutral">VERSION GARDÉE</span>',
    );
    expect(ui.el["version-value"].textContent).toBe("1.0.0");
    expect(ui.el["generate-label"].textContent).toBe("Télécharger le JSON");
  });
  it("a new generation asks the question again", () => {
    const ui = generated({});
    answers(ui, "no");
    ui.receive(sheetWith({}));
    expect(ui.el["delivered-no"].checked).toBe(false);
    expect(ui.el.question.classList.contains("to-answer")).toBe(true);
    expect(ui.el.generate.disabled).toBe(true);
  });
  it("before the generation, only the À corriger tab shows, and the arrows stay on it", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    expect(ui.source).not.toMatch(
      /\.tab:disabled|tabindex="-1" disabled|-attente"/,
    );
    expect(ui.el.tabs.hidden).toBe(false);
    expect(
      ["issues", "json", "changelog", "changes"].map(
        (n) => ui.el["tab-" + n].hidden,
      ),
    ).toStrictEqual([false, true, true, true]);
    expect(ui.el["panel-issues"].hidden).toBe(false);
    ui.el.tabs.onkeydown({ key: "ArrowRight", preventDefault() {} });
    expect(ui.el["panel-issues"].hidden).toBe(false);
    expect(ui.el["panel-json"].hidden).toBe(true);
  });
  it("after the generation with an issue, the four tabs show and À corriger is open", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(Object.assign(sheetWith({}), { issues: [ISSUE] }));
    expect(
      ["issues", "json", "changelog", "changes"].map(
        (n) => ui.el["tab-" + n].hidden,
      ),
    ).toStrictEqual([false, false, false, false]);
    expect(ui.el["panel-issues"].hidden).toBe(false);
    expect(ui.el["json-content"].hidden).toBe(false);
    expect(ui.el["changelog-content"].hidden).toBe(false);
    expect(ui.el.changes.hidden).toBe(false);
  });
  it("after the generation without an issue, À corriger disappears and the first tab, JSON, is open", () => {
    const ui = generated({});
    expect(
      ["issues", "json", "changelog", "changes"].map(
        (n) => ui.el["tab-" + n].hidden,
      ),
    ).toStrictEqual([true, false, false, false]);
    expect(ui.el["panel-json"].hidden).toBe(false);
    expect(ui.el["panel-changes"].hidden).toBe(true);
    expect(ui.el["panel-issues"].hidden).toBe(true);
  });
  it("À corriger open, a new generation without an issue switches to JSON", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(Object.assign(sheetWith({}), { issues: [ISSUE] }));
    expect(ui.el["panel-issues"].hidden).toBe(false);
    ui.receive(Object.assign(sheetWith({}), { issues: [] }));
    expect(ui.el["tab-issues"].hidden).toBe(true);
    expect(ui.el["panel-issues"].hidden).toBe(true);
    expect(ui.el["panel-json"].hidden).toBe(false);
  });
  it("a new component hides the JSON, Changelog and Changements tabs again", () => {
    const ui = generated({});
    ui.receive(Object.assign({}, selection, { id: "other", name: "Tag" }));
    expect(
      ["issues", "json", "changelog", "changes"].map(
        (n) => ui.el["tab-" + n].hidden,
      ),
    ).toStrictEqual([false, true, true, true]);
  });
  it("the card gives the last stored version, or « jamais exporté »", () => {
    const ui = fakeInterface();
    ui.receive(Object.assign({}, selection, { latestVersion: "1.2.0" }));
    expect(ui.el.counters.innerHTML).toMatch(
      /<span class="pill">dernière version <b>1\.2\.0<\/b><\/span>/,
    );
    ui.receive(
      Object.assign({}, selection, {
        id: "other",
        name: "Tag",
        latestVersion: null,
      }),
    );
    expect(ui.el.counters.innerHTML).toMatch(
      /<span class="pill pill-neutral">jamais exporté<\/span>/,
    );
    expect(ui.el.counters.innerHTML).not.toMatch(/dernière version/);
  });
  it("the tabs: 14 px text, 3 px underline, counters in brand blue", () => {
    const { source } = fakeInterface();
    expect(source).toMatch(
      /\.tab \{[^}]*padding: 10px 0;[^}]*border-bottom: 3px solid transparent;[^}]*font-size: 14px;/,
    );
    expect(source).toMatch(
      /\.counter \{[^}]*background: var\(--tile-background\); color: var\(--brand-text\);/,
    );
  });
  it("before the generation, « À corriger » is a section title, and becomes a tab again afterwards", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    expect(ui.el.tabs.classList.contains("title-only")).toBe(true);
    expect(ui.source).toMatch(
      /\.tabs\.title-only \.tab \{ border-bottom-color: transparent; cursor: default; \}/,
    );
    ui.receive(sheetWith({}));
    expect(ui.el.tabs.classList.contains("title-only")).toBe(false);
  });
  it("the radio buttons and the checkboxes are drawn with a brand blue outline", () => {
    const { source } = fakeInterface();
    expect(source).toMatch(
      /\.checkbox input \{[^}]*appearance: none;[^}]*border: 1\.5px solid var\(--brand-text\);/,
    );
    expect(source).toMatch(
      /\.checkbox input\[type="checkbox"\]:checked \{ background: var\(--brand-text\); \}/,
    );
    expect(source).not.toMatch(/accent-color/);
  });
  it("Rien à corriger before the generation: a centered empty state, that invites to generate", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive({ type: "check-result", id: "1:2", issues: [] });
    expect(ui.el["issues-ok"].hidden).toBe(false);
    expect(ui.source).toMatch(
      /<div class="empty" id="issues-ok" hidden>[\s\S]*?<p class="empty-title">Rien à corriger<\/p>\s*<p class="help" id="issues-ok-help">Le composant respecte la nomenclature\. Générer le JSON pour calculer sa version et son changelog\.<\/p>/,
    );
  });
  it("a change of component after the generation shows the counters again", () => {
    const ui = generated({});
    ui.receive(Object.assign({}, selection, { id: "other", name: "Tag" }));
    expect(ui.el.counters.hidden).toBe(false);
    expect(ui.el.tiles.hidden).toBe(true);
    expect(ui.el["version-tile"].hidden).toBe(true);
  });
  it("each level has its tag and its color", () => {
    const scenario: MockData[] = [
      [{ version: "2.0.0", level: "major" }, "MAJEURE", "tag-removed"],
      [{ version: "1.1.0", level: "minor" }, "MINEURE", "tag-modified"],
      [{ version: "1.0.1", level: "patch" }, "PATCH", "tag-added"],
      [
        {
          version: "1.0.0",
          level: null,
          detected: null,
          first: true,
          current: null,
        },
        "PREMIÈRE VERSION",
        "tag-neutral",
      ],
      [
        { version: "1.0.0", level: null, detected: null, none: true },
        "INCHANGÉE",
        "tag-neutral",
      ],
    ];
    for (const [v, label, cssClass] of scenario) {
      const ui = generated(v);
      if (!ui.el.question.hidden) answers(ui, "yes");
      expect(ui.el.tag.innerHTML).toBe(
        '<span class="tag ' + cssClass + '">' + label + "</span>",
      );
      expect(ui.el["version-value"].textContent).toBe(v.version);
    }
    const css = fakeInterface().source;
    for (const cssClass of [
      "tag-removed",
      "tag-modified",
      "tag-added",
      "tag-neutral",
    ])
      expect(css.includes("." + cssClass + " {"), cssClass).toBeTruthy();
  });
  it("the pill Version minimale des tokens requise: computed version, or non calculée in error color", () => {
    const computed = generated({ tokensVersion: "2.0.0" });
    expect(computed.el["tokens-value"].textContent).toBe("2.0.0");
    expect(computed.el["tokens-value"].title).toBe("");
    const source = computed.source;
    expect(
      source.includes(
        '<span class="pill" id="tokens-tile" hidden>Version minimale des tokens requise :<b id="tokens-value"></b></span>',
      ),
    ).toBeTruthy();
    expect(computed.el["tokens-value"].classList.contains("tokens-error")).toBe(
      false,
    );
    const zero = generated({ tokensVersion: null });
    expect(zero.el["tokens-value"].textContent).toBe("non calculée");
    expect(zero.el["tokens-value"].title).toBe("Voir l'onglet À corriger");
    expect(zero.el["tokens-value"].classList.contains("tokens-error")).toBe(
      true,
    );
    expect(zero.source).toMatch(
      /#tokens-value\.tokens-error \{ color: var\(--red\); \}/,
    );
  });
  it("the pill of the tokens says pas encore publiés for tokens not published yet, and keeps non calculée for a failure", () => {
    const unpublished = generated({
      tokensVersion: null,
      tokensUnpublished: 3,
    });
    const value = unpublished.el["tokens-value"];
    expect(value.textContent).toBe("pas encore publiés");
    expect(value.title).toBe(
      "3 tokens ou styles ne sont pas encore dans une version publiée de Canopée.",
    );
    expect(value.classList.contains("tokens-error")).toBe(false);
    const one = generated({ tokensVersion: null, tokensUnpublished: 1 });
    expect(one.el["tokens-value"].title).toBe(
      "1 token ou style n'est pas encore dans une version publiée de Canopée.",
    );
    // a failure of the computation: unchanged
    const failure = generated({ tokensVersion: null, tokensUnpublished: 0 });
    expect(failure.el["tokens-value"].textContent).toBe("non calculée");
    expect(failure.el["tokens-value"].title).toBe("Voir l'onglet À corriger");
    expect(failure.el["tokens-value"].classList.contains("tokens-error")).toBe(
      true,
    );
    // a version computed: the count does not matter
    const computed = generated({
      tokensVersion: "2.0.0",
      tokensUnpublished: 2,
    });
    expect(computed.el["tokens-value"].textContent).toBe("2.0.0");
    expect(computed.el["tokens-value"].title).toBe("");
  });
  it("Accepter: only on a warning of the generated sheet, never on an error or before the generation", () => {
    const WARNING = { ...ISSUE, location: "Valeur", variants: 0 };
    const ERROR = { ...ISSUE, level: "error", rule: "read-failed", where: "x" };
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive({ type: "check-result", id: "1:2", issues: [WARNING] });
    expect(ui.el["issues-list"].innerHTML).not.toContain("Accepter");
    ui.receive(
      Object.assign(sheetWith({}), {
        issues: [ERROR, WARNING, { ...WARNING, level: "info" }],
      }),
    );
    const html: string = ui.el["issues-list"].innerHTML;
    expect(html.match(/data-accept=/g)).toHaveLength(1);
    expect(html).toContain('data-accept="1">Accepter</button>');
    expect(html).toContain("Erreur");
    expect(ui.el["issues-accepted"].hidden).toBe(true);
  });
  it("the line Avertissements acceptés and Réafficher: shown from one accepted warning, even when none is left", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(Object.assign(sheetWith({}), { issues: [], accepted: 2 }));
    expect(ui.el["issues-accepted"].hidden).toBe(false);
    expect(ui.el["accepted-text"].textContent).toBe(
      "Avertissements acceptés : 2",
    );
    expect(ui.source).toMatch(/id="reveal">Réafficher<\/button>/);
    // the tab stays, to reach the button
    expect(ui.el["tab-issues"].hidden).toBe(false);
    expect(ui.el["issues-ok"].hidden).toBe(false);
    expect(ui.el["issues-ok-help"].textContent).toBe(
      "Tous les avertissements ont été acceptés.",
    );
    ui.el.reveal.onclick();
    expect(plain(ui.sent.at(-1))).toStrictEqual({
      type: "reveal-issues",
      id: "1:2",
    });
    const none = fakeInterface();
    none.receive(selection);
    none.receive(sheetWith({}));
    expect(none.el["issues-accepted"].hidden).toBe(true);
    expect(none.el["tab-issues"].hidden).toBe(true);
  });
  it("the question and the checkboxes share the same box: the question on top, the checkboxes under a rule, one per line", () => {
    const { source } = fakeInterface();
    expect(source).toMatch(
      /<div class="checkboxes" id="checkboxes" hidden>\s*<label class="checkbox" id="checkbox-overhaul">[^\n]*<\/label>\s*<label class="checkbox" id="checkbox-sheet-md" hidden>[^\n]*<\/label>\s*<\/div>\s*<\/div>/,
    );
    expect(source).toMatch(
      /#question-delivered, \.checkboxes \{ display: flex; flex-direction: column;/,
    );
    const i = (id: string) => source.indexOf('id="' + id + '"');
    expect(
      i("tokens-tile") < i("question") &&
        i("question") < i("question-delivered") &&
        i("question-delivered") < i("question-none") &&
        i("question-none") < i("divider") &&
        i("divider") < i("checkboxes"),
    ).toBeTruthy();
  });
  it("the checkboxes announce the version they give, and « Aucun changement » opens the box when nothing changed", () => {
    const change = generated({
      version: "1.3.0",
      current: "1.2.4",
      next: "1.3.0",
    });
    answers(change, "yes");
    expect(change.el["overhaul-label"].textContent).toBe(
      "Refonte complète, passer en 2.0.0",
    );
    expect(change.el["question-none"].hidden).toBe(true);
    expect(change.el.divider.hidden).toBe(false);
    const nothing = generated({
      version: "1.2.4",
      current: "1.2.4",
      level: null,
      detected: null,
      none: true,
      next: null,
    });
    expect(nothing.el.question.hidden).toBe(false);
    expect(nothing.el["question-delivered"].hidden).toBe(true);
    expect(nothing.el["question-none"].hidden).toBe(false);
    expect(nothing.source).toMatch(
      /id="question-none" hidden>Aucun changement dans le composant\.</,
    );
    expect(nothing.el.divider.hidden).toBe(true);
    expect(nothing.el["sheet-md-label"].textContent).toBe(
      "Fiche md modifiée, passer en 1.2.5",
    );
    expect(nothing.el["checkbox-overhaul"].hidden).toBe(true);
    const first = generated({
      version: "1.0.0",
      level: null,
      detected: null,
      first: true,
      current: null,
      next: null,
    });
    expect(first.el.question.hidden, "first version: no callout").toBe(true);
  });
  it("the checkboxes: overhaul only after « Oui », md sheet only when nothing changed, the rule follows", () => {
    const first = generated({
      version: "1.0.0",
      level: null,
      detected: null,
      first: true,
      current: null,
    });
    expect(first.el.checkboxes.hidden).toBe(true);
    expect(first.el.divider.hidden).toBe(true);
    expect(first.el["checkbox-overhaul"].hidden).toBe(true);
    const change = generated({});
    expect(
      change.el.checkboxes.hidden,
      "nothing to tick before the answer",
    ).toBe(true);
    expect(change.el.divider.hidden).toBe(true);
    answers(change, "yes");
    expect(change.el.checkboxes.hidden).toBe(false);
    expect(change.el.divider.hidden).toBe(false);
    expect(change.el["checkbox-overhaul"].hidden).toBe(false);
    expect(change.el["checkbox-sheet-md"].hidden).toBe(true);
    const nothing = generated({
      version: "1.0.0",
      level: null,
      detected: null,
      none: true,
    });
    expect(
      nothing.el["checkbox-overhaul"].hidden,
      "nothing changed: no redesign possible",
    ).toBe(true);
    expect(nothing.el["checkbox-sheet-md"].hidden).toBe(false);
    expect(
      nothing.el.divider.hidden,
      "without a question, no line above the checkboxes",
    ).toBe(true);
  });
  it("empty Changements: a centered state, with a title, when nothing changed or at the first export", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(Object.assign(sheetWith({}), { changes: { sentences: [] } }));
    expect(ui.el.changes.innerHTML).toMatch(
      /^<div class="empty"><span class="empty-icon"><svg[\s\S]*<\/svg><\/span><p class="empty-title">Aucun changement<\/p><p class="help">Le composant n&#39;a pas changé depuis le dernier export\.<\/p><\/div>$/,
    );
    ui.receive(Object.assign(sheetWith({}), { changes: null }));
    expect(ui.el.changes.innerHTML).toMatch(
      /<p class="empty-title">Premier export<\/p><p class="help">Ce composant n&#39;a pas encore de version précédente à comparer\.<\/p>/,
    );
    expect(ui.source).toMatch(
      /#panel-changes, #changes \{ flex: 1 0 auto; display: flex; flex-direction: column; \}/,
    );
  });
  it("changes compared to the shared base: « Depuis le dernier export », without a date", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(
      Object.assign(sheetWith({}), {
        changes: { sentences: ["Propriété size ajoutée"] },
      }),
    );
    expect(ui.el.changes.innerHTML).toBe(
      '<p class="help">Depuis le dernier export : propriété size ajoutée</p>',
    );
  });
  it("an error message clears the success banner of the download already done", () => {
    const ui = generated({});
    answers(ui, "yes");
    ui.el.generate.onclick();
    expect(ui.el.success.textContent).toBe("JSON téléchargé.");
    expect(ui.el.success.hidden).toBe(false);
    ui.receive({ type: "error", message: "Un autre export a eu lieu." });
    expect(ui.el.error.textContent).toBe("Un autre export a eu lieu.");
    expect(ui.el.error.hidden).toBe(false);
    expect(ui.el.success.hidden).toBe(true);
    expect(ui.el.success.textContent).toBe("");
  });
  it("checking a box asks the plugin for the version, then the title, the tag and the button follow", () => {
    const ui = generated({});
    answers(ui, "yes");
    ui.el.overhaul.checked = true;
    ui.el.overhaul.onchange();
    expect(
      plain(ui.sent.filter((m: MockData) => m.type === "choose-version")),
    ).toStrictEqual([
      {
        type: "choose-version",
        id: "1:2",
        keep: false,
        overhaul: false,
        sheetMd: false,
      },
      {
        type: "choose-version",
        id: "1:2",
        keep: false,
        overhaul: true,
        sheetMd: false,
      },
    ]);
    ui.receive({
      type: "version",
      id: "1:2",
      json: '{"x":1}',
      version: versionOf({ version: "2.0.0", level: "major" }),
    });
    expect(ui.el.name.textContent).toBe("Button");
    expect(ui.el.tag.innerHTML).toBe(
      '<span class="tag tag-removed">MAJEURE</span>',
    );
    expect(ui.el["version-value"].textContent).toBe("2.0.0");
    expect(ui.el["generate-label"].textContent).toBe("Télécharger le JSON");
    expect(ui.el.json.innerHTML).toBe(
      '{<span class="j-key">&quot;x&quot;</span>:<span class="j-number">1</span>}',
    );
  });
  it("the JSON is colored like in an editor, and its text stays escaped", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(
      Object.assign(sheetWith({}), {
        json: '{\n  "nom": "a<b",\n  "n": -1.5e2,\n  "ok": true,\n  "vide": null,\n  "x": "12 true"\n}',
      }),
    );
    expect(ui.el.json.innerHTML).toBe(
      '{\n  <span class="j-key">&quot;nom&quot;</span>: <span class="j-string">&quot;a&lt;b&quot;</span>,\n' +
        '  <span class="j-key">&quot;n&quot;</span>: <span class="j-number">-1.5e2</span>,\n' +
        '  <span class="j-key">&quot;ok&quot;</span>: <span class="j-keyword">true</span>,\n' +
        '  <span class="j-key">&quot;vide&quot;</span>: <span class="j-keyword">null</span>,\n' +
        '  <span class="j-key">&quot;x&quot;</span>: <span class="j-string">&quot;12 true&quot;</span>\n}',
    );
  });
  it("the JSON colors change with the dark theme of Figma", () => {
    const { source } = fakeInterface();
    expect(source).toMatch(
      /:root \{[^}]*--j-key: #0451a5;[^}]*--j-string: #a31515;[^}]*--j-number: #098658;[^}]*--j-keyword: #0000ff;/,
    );
    expect(source).toMatch(
      /html\.figma-dark \{[^}]*--j-key: #9cdcfe;[^}]*--j-string: #ce9178;[^}]*--j-number: #b5cea8;[^}]*--j-keyword: #569cd6;/,
    );
  });
  it("Cmd+A in the JSON selects only the JSON", () => {
    const ui = fakeInterface();
    let prevents = false;
    ui.el.json.onkeydown({
      metaKey: true,
      key: "a",
      preventDefault() {
        prevents = true;
      },
    });
    expect(prevents).toBe(true);
    expect(ui.selection.target).toBe(ui.el.json);
  });
  it("Cmd+A in the changelog selects only the changelog", () => {
    const ui = fakeInterface();
    ui.el.changelog.onkeydown({ metaKey: true, key: "a", preventDefault() {} });
    expect(ui.selection.target).toBe(ui.el.changelog);
  });
  it("the Changelog tab follows the JSON tab, on the model of the others", () => {
    const { source } = fakeInterface();
    expect(source).toMatch(
      /id="tab-json"[^\n]*>JSON<\/button>\s*<button type="button" class="tab" role="tab" id="tab-changelog" data-tab="changelog" aria-controls="panel-changelog" aria-selected="false" tabindex="-1">Changelog<\/button>/,
    );
    expect(source).toMatch(
      /<div class="panel" id="panel-changelog" role="tabpanel" aria-labelledby="tab-changelog" hidden>/,
    );
    expect(source).toMatch(
      /(?:const|var|let) TABS = \[\s*['"]issues['"],\s*['"]json['"],\s*['"]changelog['"],\s*['"]changes['"]\s*\]/,
    );
    expect(source).toMatch(
      /id="tab-changelog"[^>]*>Changelog<\/button><button[^>]*id="tab-changes"/,
    );
    expect(source).toMatch(
      /<pre id="changelog" tabindex="0" role="region" aria-label="Changelog du composant"><\/pre>/,
    );
  });
  it("after the generation, the arrows go through the four tabs and come back to the first", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(Object.assign(sheetWith({}), { issues: [ISSUE] }));
    openTab(ui, "changelog");
    ui.el.tabs.onkeydown({ key: "ArrowRight", preventDefault() {} });
    expect(
      ui.el["panel-changes"].hidden,
      "the right arrow moves to the Changements tab",
    ).toBe(false);
    ui.el.tabs.onkeydown({ key: "ArrowRight", preventDefault() {} });
    expect(
      ui.el["panel-issues"].hidden,
      "from the last tab, the right arrow goes back to the first",
    ).toBe(false);
  });
  it("after the generation, the changelog is displayed as is, without coloring", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(
      Object.assign(sheetWith({}), {
        changelog: "# Changelog de Button\n\n## 1.1.0 - 04/11/26\n",
      }),
    );
    expect(ui.el["changelog-content"].hidden).toBe(false);
    expect(ui.el.changelog.textContent).toBe(
      "# Changelog de Button\n\n## 1.1.0 - 04/11/26\n",
    );
    ui.receive({
      type: "version",
      id: "1:2",
      json: "{}",
      version: versionOf({}),
      changelog: "# Changelog de Button\n",
    });
    expect(ui.el.changelog.textContent).toBe("# Changelog de Button\n");
  });
  it("the main button downloads the JSON alone, and stores", async () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(
      Object.assign(sheetWith({}), { changelog: "# Changelog de Button\n" }),
    );
    answers(ui, "yes");
    ui.sent.length = 0;
    ui.el.generate.onclick();
    await new Promise((r) => setTimeout(r, 450));
    expect(ui.downloads.map((t: MockData) => t.name)).toStrictEqual([
      "button.json",
    ]);
    expect(ui.el.success.textContent).toBe("JSON téléchargé.");
    expect(
      ui.sent
        .map((m: MockData) => m.type)
        .filter((t: MockData) => t !== "resize"),
    ).toStrictEqual(["record-export"]);
  });
  it("in the Changelog tab, the bottom button downloads the changelog of the component alone, without storing", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(
      Object.assign(sheetWith({}), { changelog: "# Changelog de Button\n" }),
    );
    answers(ui, "yes");
    ui.sent.length = 0;
    openTab(ui, "changelog");
    ui.el.generate.onclick();
    expect(ui.downloads.map((t: MockData) => t.name)).toStrictEqual([
      "button-changelog.md",
    ]);
    expect(ui.downloads[0].href).toMatch(/text\/markdown/);
    expect(ui.el.success.textContent).toBe("Changelog téléchargé.");
    expect(
      ui.sent
        .map((m: MockData) => m.type)
        .filter((t: MockData) => t !== "resize"),
    ).toStrictEqual([]);
  });
  it("the bottom buttons act on the file of the open tab, and the plugin is called « Canopée, composants »", () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(
      Object.assign(sheetWith({}), { changelog: "# Changelog de Button\n" }),
    );
    answers(ui, "yes");
    const labels = () => [
      ui.el["generate-label"].textContent,
      ui.el["copy-label"].textContent,
    ];
    expect(labels()).toStrictEqual(["Télécharger le JSON", "Copier le JSON"]);
    openTab(ui, "changelog");
    expect(labels()).toStrictEqual([
      "Télécharger le changelog",
      "Copier le changelog",
    ]);
    openTab(ui, "json");
    expect(labels()).toStrictEqual(["Télécharger le JSON", "Copier le JSON"]);
    openTab(ui, "changes");
    expect(labels()).toStrictEqual(["Télécharger le JSON", "Copier le JSON"]);
    expect(html()).not.toMatch(/id="download-changelog"|id="copy-changelog"/);
    expect(
      JSON.parse(
        fs.readFileSync(path.join(__dirname, "..", "manifest.json"), "utf8"),
      ).name,
    ).toBe("Canopée, composants");
  });
  it("Copier le JSON copies the JSON alone, Copier le changelog copies the changelog without storing", async () => {
    const ui = fakeInterface();
    ui.receive(selection);
    ui.receive(
      Object.assign(sheetWith({}), { changelog: "# Changelog de Button\n" }),
    );
    answers(ui, "yes");
    ui.sent.length = 0;
    await ui.el.copy.onclick();
    expect(ui.copies).toStrictEqual(["{}"]);
    expect(
      ui.sent
        .map((m: MockData) => m.type)
        .filter((t: MockData) => t !== "resize"),
    ).toStrictEqual(["record-export"]);
    ui.sent.length = 0;
    openTab(ui, "changelog");
    await ui.el.copy.onclick();
    expect(ui.copies).toStrictEqual(["{}", "# Changelog de Button\n"]);
    expect(ui.el.success.textContent).toBe("Changelog copié.");
    expect(
      ui.sent
        .map((m: MockData) => m.type)
        .filter((t: MockData) => t !== "resize"),
    ).toStrictEqual([]);
  });
  it("a new component clears the tag and hides the Version and Design tokens tiles, the rule and the checkboxes", () => {
    const ui = generated({});
    ui.receive({
      type: "selection",
      id: "9:9",
      name: "Badge",
      variants: 3,
      properties: 2,
    });
    expect(ui.el.name.textContent).toBe("Badge");
    expect(ui.el.tag.innerHTML).toBe("");
    expect(ui.el["version-tile"].hidden).toBe(true);
    expect(ui.el["tokens-tile"].hidden).toBe(true);
    expect(ui.el.divider.hidden).toBe(true);
    expect(ui.el.checkboxes.hidden).toBe(true);
  });

  // ---------------------------------------------------------- a component modified after the generation
  // The real dist/ui.html plugged into the real dist/code.js, with a fake page that emits nodechange.
  const release = async () => {
    for (let i = 0; i < 5; i++) await new Promise((r) => setImmediate(r));
  };
  async function attach(): Promise<MockData> {
    const doc = buttonDocument();
    const set = doc.nodes[1];
    const pg = page("Composants");
    set.parent = pg;
    const other = connect(
      layer(
        "COMPONENT_SET",
        "Autre",
        { id: "S:200", componentPropertyDefinitions: {} },
        [layer("COMPONENT", "state=a", { id: "V:a" })],
      ),
      pg,
    );
    doc.nodes.push(other);
    doc.clock = fakeClock();
    let ui: MockData = null;
    let plugin = null;
    doc.onMessage = (m: MockData) => {
      if (ui) ui.receive(m);
    };
    plugin = createFakePlugin(doc);
    ui = fakeInterface((m: MockData) => {
      if (plugin) plugin.send(m);
    });
    await plugin.send({ type: "ui-ready" });
    await release();
    const variant = set.children[1];
    const textLayer = variant.children[1];
    const click = async (id: string) => {
      ui.el[id].onclick();
      await release();
    };
    return {
      doc,
      set,
      pg,
      other,
      ui,
      p: plugin,
      clock: doc.clock,
      variant,
      textLayer,
      click,
    };
  }
  const attachAndGenerate = async () => {
    const b = await attach();
    await b.click("generate");
    return b;
  };
  const change = (id: string, extra = {}) => ({
    type: "PROPERTY_CHANGE",
    origin: "LOCAL",
    id,
    node: { id },
    properties: ["fills"],
    ...extra,
  });
  const event = (...changes: MockData[]) => ({ nodeChanges: changes });
  const isStale = (ui: MockData) => !ui.el.stale.hidden;
  const staleCount = (p: MockData) =>
    p.messages.filter((m: MockData) => m.type === "stale").length;

  it("a modified layer of the component: banner, copy disabled, the main button regenerates", async () => {
    const { ui, pg, textLayer } = await attachAndGenerate();
    expect(!isStale(ui)).toBeTruthy();
    expect(ui.el["generate-label"].textContent).toBe("Télécharger le JSON");
    pg.trigger(event(change(textLayer.id)));
    expect(isStale(ui)).toBeTruthy();
    expect(ui.source).toMatch(
      /<p class="banner info" id="stale" hidden>Le composant a changé depuis la génération de ce JSON\.<\/p>/,
    );
    expect(ui.el.copy.disabled).toBe(true);
    expect(ui.el.generate.disabled).toBe(false);
    expect(ui.el["generate-label"].textContent).toBe("Générer de nouveau");
    expect(ui.el["icon-generate"].hidden).toBe(false);
    expect(ui.el["icon-download"].hidden).toBe(true);
  });
  it("a click on copy or on the button does nothing but regenerate when the JSON is stale", async () => {
    const { ui, pg, p, textLayer } = await attachAndGenerate();
    pg.trigger(event(change(textLayer.id)));
    await ui.el.copy.onclick();
    expect(ui.copies).toStrictEqual([]);
    await ui.el.generate.onclick();
    await release();
    expect(ui.downloads.length).toBe(0);
    expect(
      p.messages.filter((m: MockData) => m.type === "record-export").length,
    ).toBe(0);
  });
  it("after a new generation, the banner disappears and the export comes back", async () => {
    const { ui, pg, click, textLayer } = await attachAndGenerate();
    pg.trigger(event(change(textLayer.id)));
    await click("generate");
    expect(!isStale(ui)).toBeTruthy();
    expect(ui.el.copy.disabled).toBe(false);
    expect(ui.el["generate-label"].textContent).toBe("Télécharger le JSON");
    expect(ui.el["icon-download"].hidden).toBe(false);
    await click("generate");
    expect(ui.downloads.length).toBe(1);
  });
  it("a change outside the component warns of nothing", async () => {
    const { ui, pg, p } = await attachAndGenerate();
    const before = staleCount(p);
    pg.trigger(
      event(
        change("X:999", {
          node: { id: "X:999", parent: { id: "P:1", parent: null } },
        }),
        {
          type: "CREATE",
          id: "X:998",
          node: { id: "X:998", parent: { id: "X:999", parent: null } },
        },
      ),
    );
    expect(staleCount(p)).toBe(before);
    expect(!isStale(ui)).toBeTruthy();
  });
  it("moving the root does not count, moving a variant counts", async () => {
    const { ui, pg, set } = await attachAndGenerate();
    pg.trigger(
      event(
        change(set.id, { properties: ["x", "y"] }),
        change(set.id, { properties: ["relativeTransform"] }),
      ),
    );
    expect(!isStale(ui)).toBeTruthy();
    pg.trigger(event(change(set.id, { properties: ["x", "name"] })));
    expect(
      isStale(ui),
      "the root renamed while moving is modified",
    ).toBeTruthy();
    const b = await attachAndGenerate();
    b.pg.trigger(event(change(b.variant.id, { properties: ["x", "y"] })));
    expect(isStale(b.ui)).toBeTruthy();
  });
  it("a deleted layer, a created layer and an instance layer make the JSON stale", async () => {
    const scenario = {
      deleted: (b: MockData) => ({
        type: "DELETE",
        id: b.textLayer.id,
        node: {
          id: b.textLayer.id,
          removed: true,
          get parent() {
            throw new Error("nœud supprimé");
          },
        },
      }),
      created: (b: MockData) => ({
        type: "CREATE",
        id: "N:1",
        node: { id: "N:1", parent: b.variant },
      }),
      "d'instance": (b: MockData) => ({
        type: "PROPERTY_CHANGE",
        id: "I" + b.variant.children[0].id + ";55:1",
        node: { id: "I" + b.variant.children[0].id + ";55:1" },
        properties: ["fills"],
      }),
    };
    for (const [name, factory] of Object.entries(scenario)) {
      const b = await attachAndGenerate();
      b.pg.trigger(event(factory(b)));
      expect(isStale(b.ui), name).toBeTruthy();
    }
  });
  it("a layer created outside the component, or whose parent is unreadable, does not count", async () => {
    const { ui, pg } = await attachAndGenerate();
    pg.trigger(
      event({
        type: "DELETE",
        id: "X:5",
        node: {
          id: "X:5",
          removed: true,
          get parent() {
            throw new Error("nœud supprimé");
          },
        },
      }),
    );
    expect(!isStale(ui)).toBeTruthy();
  });
  it("a change during the generation makes the JSON stale as soon as the sheet arrives", async () => {
    const b = await attach();
    const read = b.p.figma.variables.getVariableByIdAsync;
    let done = false;
    b.p.figma.variables.getVariableByIdAsync = async (id: string) => {
      if (!done) {
        done = true;
        b.pg.trigger(event(change(b.textLayer.id)));
      }
      return read(id);
    };
    await b.click("generate");
    expect(done).toBeTruthy();
    expect(isStale(b.ui)).toBeTruthy();
    expect(b.ui.el["generate-label"].textContent).toBe("Générer de nouveau");
    expect(b.ui.el.copy.disabled).toBe(true);
  });
  it("switching the selection to another component removes the listener", async () => {
    const { ui, pg, p, other, textLayer } = await attachAndGenerate();
    expect(pg.listeners.length).toBe(1);
    p.figma.currentPage.selection = [other];
    await p.triggerFigma("selectionchange");
    await release();
    expect(pg.listeners.length).toBe(0);
    expect(pg.offCalls).toBe(1);
    const before = staleCount(p);
    pg.trigger(event(change(textLayer.id)));
    expect(staleCount(p)).toBe(before);
    expect(!isStale(ui)).toBeTruthy();
  });
  it("a click on a layer of the component keeps the watching", async () => {
    const { pg, p, textLayer } = await attachAndGenerate();
    p.figma.currentPage.selection = [textLayer];
    await p.triggerFigma("selectionchange");
    await release();
    expect(pg.listeners.length).toBe(1);
  });
  it("several generations leave a single listener", async () => {
    const { pg, click, ui } = await attachAndGenerate();
    await click("regenerate");
    await click("regenerate");
    expect(pg.listeners.length).toBe(1);
    expect(!isStale(ui)).toBeTruthy();
  });
  it("exporting a stale JSON is refused, without writing anything in the file", async () => {
    const { pg, p, set, textLayer } = await attachAndGenerate();
    const written: MockData[] = [];
    const write = set.setSharedPluginData;
    set.setSharedPluginData = (...args: MockData) => {
      written.push(args);
      return write(...args);
    };
    pg.trigger(event(change(textLayer.id)));
    await p.send({ type: "record-export", id: set.id });
    expect(plain(p.lastMessage())).toStrictEqual({
      type: "error",
      message:
        "Le composant a changé depuis cette génération. Rien n'a été enregistré : générer de nouveau le JSON, puis l'exporter.",
    });
    expect(written).toStrictEqual([]);
  });
  it("an unmodified component exports as before", async () => {
    const { p, set, ui, click } = await attachAndGenerate();
    const written = [];
    const write = set.setSharedPluginData;
    set.setSharedPluginData = (...args: MockData) => {
      written.push(args);
      return write(...args);
    };
    await click("generate");
    expect(written.length > 0).toBeTruthy();
    expect(!isStale(ui)).toBeTruthy();
    expect(p.messages.filter((m: MockData) => m.type === "error").length).toBe(
      0,
    );
  });
  it("a rename and an added variant update the card, without clearing the displayed error", async () => {
    const b = await attachAndGenerate();
    b.ui.receive({ type: "error", message: "Une erreur à garder." });
    expect(b.ui.el.name.textContent).toBe("Button");
    expect(b.ui.el.counters.innerHTML).toMatch(/<b>2<\/b> variantes/);
    b.set.name = "Bouton principal";
    const next = connect(
      layer("COMPONENT", "state=focus, hierarchy=primary", { id: "V:focus" }),
      b.set,
    );
    b.set.children.push(next);
    b.pg.trigger(
      event(change(b.set.id, { properties: ["name"] }), {
        type: "CREATE",
        id: "V:focus",
        node: next,
      }),
    );
    expect(b.ui.el.name.textContent, "the card waits for the delay").toBe(
      "Button",
    );
    b.clock.advance();
    expect(b.ui.el.name.textContent).toBe("Bouton principal");
    expect(b.ui.el.counters.innerHTML).toMatch(/<b>3<\/b> variantes/);
    expect(b.ui.el.error.textContent).toBe("Une erreur à garder.");
    expect(b.ui.el.error.hidden).toBe(false);
    expect(isStale(b.ui)).toBeTruthy();
  });
  it("several close changes schedule only one refresh of the card", async () => {
    const b = await attachAndGenerate();
    for (let i = 0; i < 5; i++) b.pg.trigger(event(change(b.textLayer.id)));
    expect(b.clock.pending()).toBe(1);
    const before = b.p.messages.filter(
      (m: MockData) => m.type === "card",
    ).length;
    b.clock.advance();
    expect(b.p.messages.filter((m: MockData) => m.type === "card").length).toBe(
      before + 1,
    );
  });
  it("a rename done before the generation shows in the card", async () => {
    const b = await attach();
    b.set.name = "Bouton renommé";
    await b.click("generate");
    expect(b.ui.el.name.textContent).toBe("Bouton renommé");
  });
  it("a stale message from another component, or before any generation, is ignored", async () => {
    const b = await attach();
    b.ui.receive({ type: "stale", id: "S:100" });
    expect(!isStale(b.ui)).toBeTruthy();
    await b.click("generate");
    b.ui.receive({ type: "stale", id: "S:999" });
    expect(!isStale(b.ui)).toBeTruthy();
  });
});

// ------------------------------------------------------------ the bridge
describe("The bridge", () => {
  it("the generated script starts with the id constant and has no interface part", () => {
    const code = bridgeCode();
    expect(code).toMatch(/const ID_COMPONENT_SET = "S:100"/);
    expect(!code.includes("figma.showUI")).toBeTruthy();
    expect(!code.includes("figma.ui")).toBeTruthy();
  });
  it("the committed bridge script is the one that code.js generates", () => {
    const committedText = fs.readFileSync(
      path.join(SCRIPTS, "extract.bridge.js"),
      "utf8",
    );
    const id = (committedText.match(/^const ID_COMPONENT_SET = "(.*)"$/m) ||
      [])[1];
    expect(id, "id introuvable dans scripts/extract.bridge.js").toBeTruthy();
    const regenerate = path.join(tempFolder("bridge"), "regenerated.bridge.js");
    execFileSync(
      "node",
      [
        path.join(SCRIPTS, "build-bridge.mjs"),
        "--id",
        id,
        "--output",
        regenerate,
      ],
      { stdio: "pipe" },
    );
    expect(
      fs.readFileSync(regenerate, "utf8") === committedText,
      "scripts/extract.bridge.js is stale. Run: node scripts/build-bridge.mjs --id " +
        id,
    ).toBeTruthy();
  });
  it("pasted into figma_execute, it returns exactly the JSON of the plugin", async () => {
    const { text } = await button();
    expect(await runBridge(buttonDocument(), bridgeCode())).toBe(text);
  });
  it("unknown id: clear error", async () => {
    const unknown = bridgeCode().replace('"S:100"', '"X:0"');
    await expect(runBridge(buttonDocument(), unknown)).rejects.toThrow(
      /Aucun noeud/,
    );
  });
});

// ------------------------------------------------------------ the batch export
describe("The batch export", () => {
  // The server on a free port, and the bridge script pointed at it.
  const startServer = async (options: MockData = {}) => {
    const { startBatchServer } = (await import(
      path.join(SCRIPTS, "batch-server.mjs")
    )) as MockData;
    const network = fakeNetwork(BUTTON_NETWORK);
    const server = await startBatchServer({
      out: tempFolder("batch"),
      ids: ["S:100"],
      keepVersion: true,
      port: 0,
      fetch: network.fetch,
      log: () => {},
      ...options,
    });
    const code = fs
      .readFileSync(path.join(SCRIPTS, "export-batch.bridge.js"), "utf8")
      .replace(
        'const SERVER = "http://localhost:9232"',
        'const SERVER = "http://localhost:' + server.port + '"',
      );
    return { server, network, code };
  };
  // The JSON that the plugin gives to a designer who answers « non » to the version question.
  const pluginJson = async (): Promise<string> => {
    const { p } = await openPlugin();
    await p.send({ type: "generate" });
    await p.send({
      type: "choose-version",
      id: "S:100",
      keep: true,
      overhaul: false,
      sheetMd: false,
    });
    return p.lastMessage().json;
  };

  it("writes the JSON of the plugin, stores the base and sends nothing to an interface", async () => {
    const { server, network, code } = await startServer();
    try {
      const doc = buttonDocument();
      let posted = 0;
      doc.onMessage = () => posted++;
      const result = await runBridge(doc, code);
      expect(result.exported).toBe(1);
      expect(result.remaining).toBe(0);
      const written = server.results[0];
      expect(written.errors).toEqual([]);
      expect(fs.readFileSync(written.path, "utf8")).toBe(await pluginJson());
      const base = doc.nodes[1].getSharedPluginData("canopee_sheets", "export");
      expect(JSON.parse(base).meta.version).toBe("1.0.0");
      expect(posted, "message sent to the window of the bridge").toBe(0);
      expect(
        network.calls.length,
        "the GitHub reads went through the server",
      ).toBeGreaterThan(0);
    } finally {
      await server.close();
    }
  });
  it("a second run exports nothing more", async () => {
    const { server, code } = await startServer();
    try {
      const doc = buttonDocument();
      await runBridge(doc, code);
      const again = await runBridge(doc, code);
      expect(again.exported).toBe(0);
      expect(again.remaining).toBe(0);
    } finally {
      await server.close();
    }
  });
  it("another Figma file: clear error, nothing written", async () => {
    const { server, code } = await startServer({ file: "Autre fichier" });
    try {
      await expect(runBridge(buttonDocument(), code)).rejects.toThrow(
        /Fichier Figma ouvert/,
      );
      expect(server.results).toEqual([]);
    } finally {
      await server.close();
    }
  });
  it("the JSON replaces the file of the same name in the sheets", async () => {
    const docs = tempFolder("docs");
    fs.mkdirSync(path.join(docs, "button"));
    fs.writeFileSync(path.join(docs, "button", "button.json"), "{}");
    const { server, code } = await startServer({ docs });
    try {
      await runBridge(buttonDocument(), code);
      expect(server.results[0].path).toBe(
        path.join(docs, "button", "button.json"),
      );
      expect(server.results[0].placed).toBe(true);
      expect(
        fs.readFileSync(path.join(docs, "button", "button.json"), "utf8"),
      ).toBe(await pluginJson());
    } finally {
      await server.close();
    }
  });
  it("the server relays only the Canopée repo", async () => {
    const { server } = await startServer();
    try {
      const r = await fetch(
        "http://localhost:" +
          server.port +
          "/github?url=" +
          encodeURIComponent("https://example.com/secret"),
      );
      expect(r.status).toBe(403);
    } finally {
      await server.close();
    }
  });
});

// ------------------------------------------------------------ the rebuild
describe("The rebuild", () => {
  const DEFAULT_FILE = "UWk4fT45i82ESNhGaAnj6p";
  const DEFAULT_PAGE = "Test - Components AI-ready";

  it("the rebuild script contains the core rules, and no marker anymore", () => {
    const s = returnScript();
    for (const f of [
      "function matches(",
      "function effectiveStyles(",
      "function canonical(",
    ])
      expect(s.includes(f), "absent : " + f).toBeTruthy();
    for (const m of ["__RULES__", "__SHEET__", "__CONFIG__"])
      expect(!s.includes(m), "marqueur restant : " + m).toBeTruthy();
    expect(!s.includes("START RULES")).toBeTruthy();
    const AsyncFunction = Object.getPrototypeOf(
      async function () {},
    ).constructor;
    new AsyncFunction("figma", s);
  });
  it("the rebuild: file, page, name and mark come from the configuration, with default values", () => {
    const s = returnScript();
    expect(s).toMatch(/"step":"all"\}/);
    expect(s).toMatch(
      new RegExp(
        "const FILE_KEY = CONFIG\\.file \\|\\| ['\"]" + DEFAULT_FILE + "['\"]",
      ),
    );
    const withOptions = buildReturn([
      "--file",
      "F1",
      "--page",
      "Ma page",
      "--name",
      "IA/Button",
    ]);
    expect(withOptions).toMatch(
      /"file":"F1","page":"Ma page","name":"IA\/Button"/,
    );
  });
  it("a file other than the one in the configuration is refused, with a clear error", async () => {
    await expect(
      runBridge(
        { fileKey: "OTHER", pages: [page(DEFAULT_PAGE)] },
        returnScript(),
      ),
    ).rejects.toThrow(
      new RegExp("Fichier refusé : OTHER \\(attendu " + DEFAULT_FILE + "\\)"),
    );
    await expect(
      runBridge(
        { fileKey: DEFAULT_FILE, pages: [page(DEFAULT_PAGE)] },
        buildReturn(["--file", "F1"]),
      ),
    ).rejects.toThrow(/Fichier refusé : UWk4fT45i82ESNhGaAnj6p \(attendu F1\)/);
  });
  it("the file of the configuration passes the check, the missing page is reported afterwards", async () => {
    await expect(
      runBridge(
        { fileKey: "F1", pages: [page("Autre page")] },
        buildReturn(["--file", "F1", "--page", "Ma page"]),
      ),
    ).rejects.toThrow(/Page introuvable : Ma page/);
  });
  it("the delete step only removes the named set and the components that carry its mark", async () => {
    const p = page(DEFAULT_PAGE, [
      { type: "COMPONENT_SET", name: "Retour/Button" },
      { type: "COMPONENT", name: "state=default", mark: "round-trip-button" },
      { type: "COMPONENT", name: "state=hover", mark: "round-trip-button" },
      { type: "COMPONENT", name: "state=default", mark: "round-trip-tag" },
      { type: "COMPONENT", name: "state=default" },
      { type: "COMPONENT_SET", name: "Button", mark: "round-trip-button" },
      { type: "COMPONENT_SET", name: "Retour/Tag" },
      { type: "FRAME", name: "Retour/Button" },
    ]);
    const report = JSON.parse(
      await runBridge(
        { fileKey: DEFAULT_FILE, pages: [p] },
        buildReturn(["--step", "delete"]),
      ),
    );
    expect(report.deleted).toStrictEqual([
      "COMPONENT_SET Retour/Button",
      "COMPONENT state=default",
      "COMPONENT state=hover",
    ]);
    expect(
      p.children.map(
        (n: MockData) => n.type + " " + n.name + " " + n.getPluginData("mark"),
      ),
    ).toStrictEqual([
      "COMPONENT state=default round-trip-tag",
      "COMPONENT state=default ",
      "COMPONENT_SET Button round-trip-button",
      "COMPONENT_SET Retour/Tag ",
      "FRAME Retour/Button ",
    ]);
  });
});

// ------------------------------------------------------------ the extraction context
describe("The extraction context", () => {
  it("two simultaneous extractions share nothing: each gives the expected JSON", async () => {
    const { text } = await button();
    const doc = buttonDocument();
    const p = createFakePlugin(doc);
    const [e1, e2] = await Promise.all([
      p.__test.extract(doc.selection[0]),
      p.__test.extract(doc.selection[0]),
    ]);
    expect(p.__test.serialize(e1)).toBe(text);
    expect(p.__test.serialize(e2)).toBe(text);
  });
});

// ------------------------------------------------------------ the nested instances
// A nested Button, with a text, two booleans and a swap, and two icons to place in it.
const nestedIcon = (id: string, name: string, key: string): MockData => ({
  id,
  type: "COMPONENT",
  name,
  key,
  remote: true,
  parent: null,
});
const ICON_DEFAULT = nestedIcon("IC:1", "icon/account-balance", "KEY-IC-1");
const ICON_ARROW = nestedIcon("IC:2", "icon/arrow-forward", "KEY-IC-2");
// the same icon as IC:1, read under another id
const ICON_DEFAULT_AGAIN = nestedIcon(
  "IC:3",
  "icon/account-balance",
  "KEY-IC-1",
);
const nestedButtonSet = {
  type: "COMPONENT_SET",
  name: "Button",
  key: "KEY-NB-SET",
  componentPropertyDefinitions: {
    state: {
      type: "VARIANT",
      defaultValue: "default",
      variantOptions: ["default", "hover"],
    },
    "label#1:1": { type: "TEXT", defaultValue: "Label" },
    "showLeftIcon#1:2": { type: "BOOLEAN", defaultValue: false },
    "showRightIcon#1:3": { type: "BOOLEAN", defaultValue: false },
    "leftIcon#1:4": { type: "INSTANCE_SWAP", defaultValue: "IC:1" },
  },
};
const nestedButton = {
  id: "NB:1",
  type: "COMPONENT",
  name: "state=default",
  key: "KEY-NB-V",
  remote: false,
  parent: nestedButtonSet,
};
// What a component sets on its nested Button, in the order Figma gives it.
const buttonSettings = (over: MockData = {}): MockData => ({
  "showRightIcon#1:3": { type: "BOOLEAN", value: false },
  "leftIcon#1:4": { type: "INSTANCE_SWAP", value: "IC:1" },
  "label#1:1": { type: "TEXT", value: "Label" },
  state: { type: "VARIANT", value: "default" },
  "showLeftIcon#1:2": { type: "BOOLEAN", value: false },
  ...over,
});

// A component with a nested Button and an icon. inside: what the nested Button holds, as the
// instance shows it (its root fill and padding, the variable of its vector), all of it set
// in the Button itself. settings: what the component sets on the Button.
const withNestedButton = (
  options: {
    inside?: { fill?: string; padding?: number; vector?: string };
    settings?: MockData;
    sizing?: string;
  } = {},
): MockData => {
  const inside = {
    fill: "v-b7",
    padding: 12,
    vector: "v-w",
    ...(options.inside || {}),
  };
  const set = connect(
    layer(
      "COMPONENT_SET",
      "FileInput",
      {
        id: "S:700",
        key: "KEY-FILE",
        componentPropertyDefinitions: {
          state: {
            type: "VARIANT",
            defaultValue: "default",
            variantOptions: ["default"],
          },
        },
      },
      [
        layer(
          "COMPONENT",
          "state=default",
          { id: "V:700", x: 0, y: 0, layoutMode: "VERTICAL" },
          [
            layer(
              "INSTANCE",
              "button",
              {
                id: "BT:700",
                mainComponent: nestedButton,
                componentProperties: buttonSettings(options.settings),
                fills: [solid(0, 0, 0.56)],
                boundVariables: {
                  fills: [alias(inside.fill)],
                  paddingTop: alias("v-s"),
                },
                layoutMode: "HORIZONTAL",
                paddingTop: inside.padding,
                paddingBottom: 0,
                paddingLeft: 0,
                paddingRight: 0,
                layoutSizingHorizontal: options.sizing || "FILL",
                layoutSizingVertical: "HUG",
              },
              [
                layer("VECTOR", "Vector", {
                  id: "BTV:700",
                  fills: [solid(1, 1, 1)],
                  boundVariables: { fills: [alias(inside.vector)] },
                }),
              ],
            ),
            layer(
              "INSTANCE",
              "icon",
              {
                id: "IN:700",
                mainComponent: ICON_DEFAULT,
                layoutSizingHorizontal: "HUG",
                layoutSizingVertical: "HUG",
              },
              [
                layer("VECTOR", "Vector", {
                  id: "INV:700",
                  fills: [solid(0, 0, 0.56)],
                  boundVariables: { fills: [alias("v-b8")] },
                }),
              ],
            ),
          ],
        ),
      ],
    ),
  );
  return {
    fileName: "Test",
    collections: COLLECTIONS,
    variables: VARIABLES,
    libraries: [{ key: "CKR", libraryName: "Fondations Canopée" }],
    nodes: [ICON_DEFAULT, ICON_ARROW, ICON_DEFAULT_AGAIN, set],
    selection: [set],
  };
};

// A component in loading with a nested Spinner, white or blue according to a function of
// hierarchy and colorScheme, as in Button and IconButton.
const spinnerOf = (color: string): MockData => ({
  id: "SP:" + color,
  type: "COMPONENT",
  name: "colorScheme=" + color,
  key: "KEY-SP-" + color,
  remote: false,
  parent: { type: "COMPONENT_SET", name: "Spinner", key: "KEY-SP" },
});
const loadingDocument = (
  schemes: string[],
  exists: (hierarchy: string, scheme: string) => boolean,
  color: (hierarchy: string, scheme: string) => string,
): MockData => {
  const variants: MockData[] = [];
  let y = 0;
  for (const loading of ["false", "true"])
    for (const hierarchy of ["primary", "secondary"])
      for (const scheme of schemes) {
        if (!exists(hierarchy, scheme)) continue;
        const children = [layer("TEXT", "label", { characters: "Label" })];
        if (loading === "true")
          children.push(
            layer("INSTANCE", "spinner", {
              mainComponent: spinnerOf(color(hierarchy, scheme)),
            }),
          );
        variants.push(
          layer(
            "COMPONENT",
            "loading=" +
              loading +
              ", hierarchy=" +
              hierarchy +
              ", colorScheme=" +
              scheme,
            { x: 0, y: (y += 100) },
            children,
          ),
        );
      }
  const set = connect(
    layer(
      "COMPONENT_SET",
      "LoadingButton",
      {
        id: "S:800",
        key: "KEY-LOADING",
        componentPropertyDefinitions: {
          loading: {
            type: "VARIANT",
            defaultValue: "false",
            variantOptions: ["false", "true"],
          },
          hierarchy: {
            type: "VARIANT",
            defaultValue: "primary",
            variantOptions: ["primary", "secondary"],
          },
          colorScheme: {
            type: "VARIANT",
            defaultValue: "default",
            variantOptions: schemes,
          },
        },
      },
      variants,
    ),
  );
  return {
    fileName: "Test",
    collections: [],
    variables: [],
    nodes: [set],
    selection: [set],
  };
};
// The color of the Spinner that the trees of the sheet give to each variant in loading.
const spinnerColors = (plugin: MockData, sheet: MockData) => {
  const out: Record<string, string> = {};
  for (const v of sheet.variants) {
    if (v.values.loading !== "true") continue;
    const tree = plugin.__test.applicableTree(sheet.structure.trees, v.values);
    const spinner = tree.tree.find((n: MockData) => n.name === "spinner");
    out[v.values.hierarchy + "/" + v.values.colorScheme] =
      spinner.values.colorScheme;
  }
  return out;
};

describe("The nested instances", () => {
  it("what the component sets on a nested instance: text, boolean and swap that differ from the default, sorted by name", async () => {
    const { sheet } = await exportSheet(
      withNestedButton({
        settings: {
          "label#1:1": { type: "TEXT", value: "Importer fichier" },
          "showLeftIcon#1:2": { type: "BOOLEAN", value: true },
          "leftIcon#1:4": { type: "INSTANCE_SWAP", value: "IC:2" },
        },
      }),
    );
    const button = sheet.structure.trees[0].tree[0];
    expect(button).toStrictEqual({
      name: "button",
      type: "instance",
      component: "Button",
      values: { state: "default" },
      properties: {
        label: { text: "Importer fichier" },
        leftIcon: { swap: "icon/arrow-forward" },
        showLeftIcon: true,
      },
    });
    expect(Object.keys(button.properties)).toStrictEqual([
      "label",
      "leftIcon",
      "showLeftIcon",
    ]);
    // the component placed by the swap is in the index, with its key, but not in uses
    expect(sheet.components["icon/arrow-forward"]).toStrictEqual({
      library: null,
      key: "KEY-IC-2",
    });
    expect(sheet.structure.uses).toStrictEqual([
      "Button",
      "icon/account-balance",
    ]);
  });
  it("a nested instance left at its defaults has no properties, nor a swap to the same component under another id", async () => {
    const { sheet } = await exportSheet(
      withNestedButton({
        settings: {
          "leftIcon#1:4": { type: "INSTANCE_SWAP", value: "IC:3" },
        },
      }),
    );
    expect(sheet.structure.trees[0].tree[0]).toStrictEqual({
      name: "button",
      type: "instance",
      component: "Button",
      values: { state: "default" },
    });
    expect(sheet.components["icon/arrow-forward"]).toBe(undefined);
  });
  it("trees: a when that takes the variants of another tree gives way to configs (Spinner of Button)", async () => {
    // white for primary in default or business, and for secondary in inverse; blue otherwise.
    // secondary has no business variant: the when of the blue Spinner names default and
    // inverse, and took the variant primary/default from the white one.
    const white = (h: string, s: string) =>
      (h === "primary" && s !== "inverse") ||
      (h === "secondary" && s === "inverse");
    const doc = loadingDocument(
      ["default", "inverse", "business"],
      (h, s) => !(h === "secondary" && s === "business"),
      (h, s) => (white(h, s) ? "white" : "blue"),
    );
    const { plugin, sheet } = await exportSheet(doc);
    expect(spinnerColors(plugin, sheet)).toStrictEqual({
      "primary/default": "white",
      "primary/inverse": "blue",
      "primary/business": "white",
      "secondary/default": "blue",
      "secondary/inverse": "white",
    });
    // the white Spinner lost primary/default: it lists its variants, the blue one keeps its when
    const trees = sheet.structure.trees;
    expect(trees.length).toBe(3);
    expect(trees[1]).toStrictEqual({
      when: {},
      configs: [
        { loading: "true", hierarchy: "primary", colorScheme: "default" },
        { loading: "true", hierarchy: "primary", colorScheme: "business" },
        { loading: "true", hierarchy: "secondary", colorScheme: "inverse" },
      ],
      tree: trees[1].tree,
    });
    expect(trees[2].when).toStrictEqual({
      loading: "true",
      colorScheme: ["default", "inverse"],
    });
    expect(trees[2].configs).toBe(undefined);
  });
  it("trees: two trees with the same when, the second is told apart by configs (Spinner of IconButton)", async () => {
    const doc = loadingDocument(
      ["default", "inverse"],
      () => true,
      (h, s) => ((h === "primary") === (s === "default") ? "white" : "blue"),
    );
    const { plugin, sheet } = await exportSheet(doc);
    expect(spinnerColors(plugin, sheet)).toStrictEqual({
      "primary/default": "white",
      "primary/inverse": "blue",
      "secondary/default": "blue",
      "secondary/inverse": "white",
    });
    expect(
      plain(sheet.structure.trees.map((t: MockData) => t.when)),
    ).toStrictEqual([{}, { loading: "true" }, {}]);
    expect(sheet.structure.trees[2].configs).toStrictEqual([
      { loading: "true", hierarchy: "primary", colorScheme: "inverse" },
      { loading: "true", hierarchy: "secondary", colorScheme: "default" },
    ]);
  });
  it("trees grouped by when or by configs: the same trees for each variant, no change", async () => {
    const doc = loadingDocument(
      ["default", "inverse"],
      () => true,
      (h, s) => ((h === "primary") === (s === "default") ? "white" : "blue"),
    );
    const { plugin, sheet } = await exportSheet(doc);
    const { changeLevel, compareSheets, applicableTree } = plugin.__test;
    const regrouped = plain(sheet);
    // every tree but the base becomes the list of its variants
    regrouped.structure.trees = sheet.structure.trees.map(
      (t: MockData, i: number) =>
        i === 0
          ? t
          : {
              when: {},
              configs: sheet.variants
                .map((v: MockData) => v.values)
                .filter(
                  (cfg: MockData) =>
                    applicableTree(sheet.structure.trees, cfg) === t ||
                    key(applicableTree(sheet.structure.trees, cfg)) === key(t),
                ),
              tree: t.tree,
            },
    );
    expect(changeLevel(sheet, regrouped)).toBe(null);
    expect(plain(compareSheets(sheet, regrouped))).toStrictEqual([]);
    // a real difference in the tree of a variant is still seen
    const other = plain(regrouped);
    other.structure.trees[2].tree.pop();
    expect(changeLevel(sheet, other)).toBe("minor");
    expect(compareSheets(sheet, other)).toContain(
      "Structure des calques modifiée",
    );
  });
  it("the vectors inside a nested component are not exported, those of an icon are", async () => {
    const { sheet } = await exportSheet(withNestedButton());
    expect(sheet.styles.default["icon/vector"]).toStrictEqual({
      background: { token: "color/blue/800" },
    });
    expect(sheet.styles.default["button/vector"]).toBe(undefined);
    // color/white is only used inside the nested Button
    expect(sheet.tokens["color/white"]).toBe(undefined);
  });
  it("only the inside of a nested component changes: no change, and nothing in the changelog", async () => {
    const plugin = createFakePlugin(withNestedButton());
    const { changeLevel, compareSheets, serialize, extract } = plugin.__test;
    const sheetOf = async (doc: MockData) =>
      JSON.parse(serialize(await extract(doc.selection[0])));
    const base = await sheetOf(withNestedButton());
    // the Button changed: its fill, its padding and the color of its icon
    const next = await sheetOf(
      withNestedButton({
        inside: { fill: "v-b8", padding: 16, vector: "v-b7" },
      }),
    );
    expect(base.styles.default.button.background).toStrictEqual({
      token: "color/blue/700",
    });
    expect(next.styles.default.button.background).toStrictEqual({
      token: "color/blue/800",
    });
    expect(changeLevel(base, next)).toBe(null);
    expect(plain(compareSheets(base, next))).toStrictEqual([]);
    // what the component sets on the Button counts: its sizing, its texts
    const hug = await sheetOf(withNestedButton({ sizing: "HUG" }));
    expect(changeLevel(base, hug)).toBe("patch");
    const label = await sheetOf(
      withNestedButton({
        settings: { "label#1:1": { type: "TEXT", value: "Importer" } },
      }),
    );
    expect(changeLevel(base, label)).toBe("minor");
    expect(compareSheets(base, label)).toContain(
      "Structure des calques modifiée",
    );
  });
  it("a base exported before 0.8.0: the vectors of a nested component and the properties it lacks do not count", async () => {
    const plugin = createFakePlugin(withNestedButton());
    const { changeLevel, compareSheets, serialize, extract } = plugin.__test;
    const doc = withNestedButton({
      settings: {
        "label#1:1": { type: "TEXT", value: "Importer fichier" },
        "leftIcon#1:4": { type: "INSTANCE_SWAP", value: "IC:2" },
      },
    });
    const next = JSON.parse(serialize(await extract(doc.selection[0])));
    // the same component, as the plugin 0.7.20 exported it
    const old = plain(next);
    old._tool = "canopee-export-components 0.7.20";
    delete old.structure.trees[0].tree[0].properties;
    delete old.components["icon/arrow-forward"];
    old.styles.default["button/vector"] = {
      background: { token: "color/white" },
    };
    old.tokens["color/white"] = {
      library: "Fondations Canopée",
      collection: "Primitive",
      key: "K-white",
    };
    expect(changeLevel(old, next)).toBe(null);
    expect(plain(compareSheets(old, next))).toStrictEqual([]);
    // from a base of the plugin 0.8.0, the properties count
    const recent = plain(old);
    recent._tool = "canopee-export-components 0.8.0";
    expect(changeLevel(recent, next)).toBe("minor");
  });
  it("api.exposed: the properties of a nested component do not count, the component exposed does", async () => {
    const { changeLevel } = (await button()).plugin.__test;
    const a = plain(real03());
    a.api.exposed = [{ from: "FormLabel", props: ["label"] }];
    const b = plain(a);
    b.api.exposed[0].props.push("showTooltip");
    expect(changeLevel(a, b)).toBe(null);
    const c = plain(a);
    c.api.exposed[0].from = "Link";
    expect(changeLevel(a, c)).toBe("patch");
  });
});

// ------------------------------------------------------------ the templates
describe("A template, recognized by its page in the library", () => {
  const TEMPLATE_LEVELS = [
    ["Templates - Blocks", "block", "Template de bloc."],
    ["Templates - Sections", "section", "Template de section."],
    ["Templates - Pages", "page", "Template de page."],
  ];
  const inPage = (pageName: string, fields = {}) => {
    const d = deviationsDocument();
    Object.assign(
      d.selection[0],
      {
        name: "Loader",
        parent: {
          type: "FRAME",
          name: "Loader",
          parent: { type: "PAGE", name: pageName },
        },
      },
      fields,
    );
    return d;
  };
  const templateIssues = (sheet: MockData) =>
    sheet.issues.filter((i: MockData) => i.where === "meta.templateLevel");

  for (const [pageName, level, mention] of TEMPLATE_LEVELS) {
    it(
      pageName +
        ": level " +
        level +
        ", sans défaut quand la description commence par la mention",
      async () => {
        const { sheet } = await exportSheet(
          inPage(pageName, {
            description: mention + " Le Loader indique un chargement.",
          }),
        );
        expect(sheet.meta.templateLevel).toBe(level);
        expect(templateIssues(sheet)).toStrictEqual([]);
      },
    );
  }
  it("the level follows the type and comes before figmaKey", async () => {
    const { sheet } = await exportSheet(
      inPage("Templates - Blocks", { description: "Template de bloc." }),
    );
    expect(Object.keys(sheet.meta)).toStrictEqual([
      "name",
      "version",
      "tokensVersion",
      "codeVersion",
      "type",
      "templateLevel",
      "figmaKey",
      "library",
      "documentationLinks",
    ]);
  });
  it("a template has the type template, without extends", async () => {
    const { sheet } = await exportSheet(
      inPage("Templates - Blocks", { description: "Template de bloc." }),
    );
    expect(sheet.meta.type).toBe("template");
    expect(!("extends" in sheet.meta)).toBeTruthy();
  });
  it("a template built on another component has the type template and keeps extends", async () => {
    const d = inPage("Templates - Blocks", {
      description: "Template de bloc.",
    });
    const base = connect(
      layer(
        "COMPONENT",
        "Spinner",
        { id: "C:9", key: "KEY-SPINNER", width: 200, height: 200 },
        [layer("TEXT", "label", { characters: "x", autoRename: false })],
      ),
    );
    const variant = d.selection[0].children[0];
    const instance = connect(
      layer("INSTANCE", "loader", {
        mainComponent: base,
        isExposedInstance: true,
        componentProperties: {},
      }),
      variant,
    );
    variant.children.push(instance);
    const { sheet } = await exportSheet(d);
    expect(sheet.meta.type).toBe("template");
    expect(sheet.meta.extends).toBe("Spinner");
  });
  it("every exposed instance that is not an icon is listed in api.exposed, the first one in extends", async () => {
    const d = inPage("Forms", { description: "Le champ." });
    const variant = d.selection[0].children[0];
    const base = (name: string, id: string) =>
      connect(
        layer(
          "COMPONENT",
          name,
          { id, key: "KEY-" + name, width: 200, height: 40 },
          [layer("TEXT", "label", { characters: "x", autoRename: false })],
        ),
      );
    for (const [layerName, comp] of [
      ["label", base("_FormLabel", "C:21")],
      ["helper", base("_FormHelperText", "C:22")],
      ["message", base("_FormHelperText", "C:23")],
    ] as const) {
      const instance = connect(
        layer("INSTANCE", layerName, {
          mainComponent: comp,
          isExposedInstance: true,
          componentProperties: {},
        }),
        variant,
      );
      variant.children.push(instance);
    }
    const { sheet } = await exportSheet(d);
    expect(sheet.meta.type).toBe("composed");
    expect(sheet.meta.extends).toBe("_FormLabel");
    expect(sheet.api.exposed.map((e: MockData) => e.from)).toStrictEqual([
      "_FormLabel",
      "_FormHelperText",
      "_FormHelperText",
    ]);
  });
  it("an exposed IconButton is listed in api.exposed, an exposed icon is not, and extends names the larger component", async () => {
    const d = inPage("Structure", { description: "La fenêtre." });
    const variant = d.selection[0].children[0];
    const comp = (name: string, id: string, size: number, text: boolean) =>
      connect(
        layer(
          "COMPONENT",
          name,
          { id, key: "KEY-" + name, width: size, height: size },
          text
            ? [layer("TEXT", "label", { characters: "x", autoRename: false })]
            : [layer("VECTOR", "vector", {})],
        ),
      );
    for (const [layerName, c, props] of [
      ["icon", comp("icon/close", "C:51", 24, false), {}],
      [
        "close-button",
        comp("IconButton", "C:52", 40, false),
        { state: { type: "VARIANT", value: "default" } },
      ],
      ["primary-button", comp("Button", "C:53", 120, true), {}],
    ] as const) {
      const instance = connect(
        layer("INSTANCE", layerName, {
          mainComponent: c,
          isExposedInstance: true,
          componentProperties: props,
        }),
        variant,
      );
      variant.children.push(instance);
    }
    const { sheet } = await exportSheet(d);
    expect(sheet.api.exposed.map((e: MockData) => e.from)).toStrictEqual([
      "IconButton",
      "Button",
    ]);
    expect(sheet.meta.extends).toBe("Button");
  });
  it("an instance exposed only in another variant than the default one is listed, once", async () => {
    const d = inPage("Content", { description: "L'information." });
    const set = d.selection[0];
    const button = connect(
      layer(
        "COMPONENT",
        "Button",
        { id: "C:61", key: "KEY-BTN", width: 120, height: 40 },
        [layer("TEXT", "label", { characters: "x", autoRename: false })],
      ),
    );
    for (const name of [
      "Size=Large, state=enabled, isSelected=false",
      "Size=Large, state=hover, isSelected=false",
    ]) {
      const variant = connect(layer("COMPONENT", name, { x: 0, y: 100 }), set);
      const instance = connect(
        layer("INSTANCE", "action", {
          mainComponent: button,
          isExposedInstance: true,
          componentProperties: {},
        }),
        variant,
      );
      variant.children = [instance];
      set.children.push(variant);
    }
    const { sheet } = await exportSheet(d);
    expect(sheet.api.exposed.map((e: MockData) => e.from)).toStrictEqual([
      "Button",
    ]);
    expect(sheet.meta.extends).toBe("Button");
  });
  it("an exposed instance placed in another frame from one variant to the next is listed once", async () => {
    const d = inPage("Content", { description: "La donnée." });
    const set = d.selection[0];
    const helper = connect(
      layer(
        "COMPONENT",
        "_FormHelperText",
        { id: "C:71", key: "KEY-FHT", width: 200, height: 24 },
        [layer("TEXT", "message", { characters: "x", autoRename: false })],
      ),
    );
    const first = set.children[0];
    const box = connect(layer("FRAME", "content", {}), first);
    const inBox = connect(
      layer("INSTANCE", "message", {
        mainComponent: helper,
        isExposedInstance: true,
        componentProperties: {},
      }),
      box,
    );
    box.children = [inBox];
    first.children.push(box);
    const other = connect(
      layer("COMPONENT", "Size=Large, state=enabled, isSelected=false", {
        x: 0,
        y: 100,
      }),
      set,
    );
    const atRoot = connect(
      layer("INSTANCE", "message", {
        mainComponent: helper,
        isExposedInstance: true,
        componentProperties: {},
      }),
      other,
    );
    other.children = [atRoot];
    set.children.push(other);
    const { sheet } = await exportSheet(d);
    expect(sheet.api.exposed.map((e: MockData) => e.from)).toStrictEqual([
      "_FormHelperText",
    ]);
  });
  it("an instance exposed inside another exposed instance is not listed again", async () => {
    const d = inPage("Forms", { description: "Le champ." });
    const variant = d.selection[0].children[0];
    const link = connect(
      layer(
        "COMPONENT",
        "Link",
        { id: "C:41", key: "KEY-LINK", width: 80, height: 24 },
        [layer("TEXT", "label", { characters: "x", autoRename: false })],
      ),
    );
    const formLabel = connect(
      layer(
        "COMPONENT",
        "_FormLabel",
        { id: "C:42", key: "KEY-FL", width: 300, height: 80 },
        [layer("TEXT", "label", { characters: "x", autoRename: false })],
      ),
    );
    const outer = connect(
      layer("INSTANCE", "label", {
        mainComponent: formLabel,
        isExposedInstance: true,
        componentProperties: {},
      }),
      variant,
    );
    const inner = connect(
      layer("INSTANCE", "more-button", {
        mainComponent: link,
        isExposedInstance: true,
        componentProperties: {},
      }),
      outer,
    );
    outer.children = [inner];
    variant.children.push(outer);
    const { sheet } = await exportSheet(d);
    expect(sheet.api.exposed.map((e: MockData) => e.from)).toStrictEqual([
      "_FormLabel",
    ]);
  });
  it("a hidden layer keeps its size without an issue, Figma gives it a fixed size", async () => {
    const d = inPage("Forms", { description: "Le champ." });
    const variant = d.selection[0].children[0];
    for (const [name, visible] of [
      ["hidden-box", false],
      ["shown-box", true],
    ] as const) {
      const frame = connect(
        layer("FRAME", name, {
          visible,
          width: 120,
          height: 24,
          layoutSizingHorizontal: "FIXED",
          layoutSizingVertical: "FIXED",
        }),
        variant,
      );
      variant.children.push(frame);
    }
    const { sheet } = await exportSheet(d);
    const where = issuesFor(sheet, "raw-value").map((i: MockData) => i.where);
    expect(where.some((w: string) => w.startsWith("styles.hidden-box."))).toBe(
      false,
    );
    expect(where.some((w: string) => w.startsWith("styles.shown-box."))).toBe(
      true,
    );
  });
  it("an element drawn by the browser (native/) keeps its size without an issue", async () => {
    const d = inPage("Forms", { description: "Le champ." });
    const variant = d.selection[0].children[0];
    const comp = (name: string, id: string) =>
      connect(
        layer("COMPONENT", name, {
          id,
          key: "KEY-" + id,
          width: 4,
          height: 24,
        }),
      );
    for (const [name, mc] of [
      ["cursor", comp("native/Cursor", "C:31")],
      ["badge", comp("Badge", "C:32")],
    ] as const) {
      const instance = connect(
        layer("INSTANCE", name, {
          mainComponent: mc,
          componentProperties: {},
          width: 4,
          height: 24,
          layoutSizingHorizontal: "FIXED",
          layoutSizingVertical: "FIXED",
        }),
        variant,
      );
      variant.children.push(instance);
    }
    const { sheet } = await exportSheet(d);
    const where = issuesFor(sheet, "raw-value").map((i: MockData) => i.where);
    expect(where.some((w: string) => w.startsWith("styles.cursor."))).toBe(
      false,
    );
    expect(where.some((w: string) => w.startsWith("styles.badge."))).toBe(true);
  });
  it("the tokens version counts the tokens of a nested component, not those of an asset", async () => {
    const seen = async (componentName: string) => {
      const d = inPage("Forms", { description: "Le champ." });
      const variant = d.selection[0].children[0];
      const mc = connect(
        layer("COMPONENT", componentName, {
          id: "C:61",
          key: "KEY-C:61",
          width: 8,
          height: 8,
        }),
      );
      const instance = connect(
        layer(
          "INSTANCE",
          "nested",
          { mainComponent: mc, componentProperties: {}, width: 8, height: 8 },
          [
            layer("RECTANGLE", "shape", {
              fills: [solid(0, 0, 0.5)],
              boundVariables: { fills: [alias("v-b8")] },
            }),
          ],
        ),
        variant,
      );
      variant.children.push(instance);
      d.variables = VARIABLES;
      d.collections = COLLECTIONS;
      const p = createFakePlugin(d);
      let inputs: MockData = null;
      const sheet = await p.__test.extract(d.selection[0], {
        computeTokensVersion: async (i: MockData) => {
          inputs = plain(i);
          // the real computation, over a Canopée that holds none of these tokens
          return p.__test.computeTokensVersion(i, {
            versions: async () => ["2.0.0"],
            paths: async () => new Set(["spacing.16"]),
          });
        },
      });
      return { inputs, sheet: plain(sheet) };
    };
    const component = await seen("Badge");
    expect(Object.keys(component.inputs.tokens)).toContain("color/blue/800");
    // the nested token counts for the version, but stays out of the tokens index of the sheet
    expect(Object.keys(component.sheet.tokens)).not.toContain("color/blue/800");
    const issue = component.sheet.issues.find(
      (i: MockData) =>
        i.rule === "token-unpublished" && i.message.includes("color/blue/800"),
    );
    expect(issue.where).toBe("structure.uses");
    expect(issue.message).toContain("dans un composant inclus");
    // not published yet: information, also for the tokens of an included component
    expect(issue.level).toBe("info");
    const asset = await seen("icon/star");
    expect(Object.keys(asset.inputs.tokens)).not.toContain("color/blue/800");
  });
  it("an element drawn by the browser (native/) keeps its colors and spacing without an issue", async () => {
    const d = inPage("Forms", { description: "Le champ." });
    const variant = d.selection[0].children[0];
    const comp = (name: string, id: string) =>
      connect(
        layer("COMPONENT", name, {
          id,
          key: "KEY-" + id,
          width: 200,
          height: 300,
        }),
      );
    for (const [name, mc] of [
      ["picker", comp("native/DatePicker", "C:41")],
      ["panel", comp("Panel", "C:42")],
    ] as const) {
      const instance = connect(
        layer("INSTANCE", name, {
          mainComponent: mc,
          componentProperties: {},
          width: 200,
          height: 300,
          layoutMode: "VERTICAL",
          itemSpacing: 12,
          paddingTop: 16,
          paddingRight: 16,
          paddingBottom: 16,
          paddingLeft: 16,
          fills: [
            {
              type: "SOLID",
              visible: true,
              opacity: 1,
              color: { r: 1, g: 1, b: 1 },
            },
          ],
        }),
        variant,
      );
      variant.children.push(instance);
    }
    const { sheet } = await exportSheet(d);
    const where = issuesFor(sheet, "raw-value").map((i: MockData) => i.where);
    expect(where.some((w: string) => w.startsWith("styles.picker."))).toBe(
      false,
    );
    expect(where.some((w: string) => w.startsWith("styles.panel."))).toBe(true);
  });
  it("a description without a mention is reported, and the level stays written", async () => {
    const { sheet } = await exportSheet(
      inPage("Templates - Sections", {
        description: "Le Header assemble un logo et un menu.",
      }),
    );
    expect(sheet.meta.templateLevel).toBe("section");
    expect(
      templateIssues(sheet).map((i: MockData) => [i.level, i.rule, i.message]),
    ).toStrictEqual([
      [
        "warning",
        "template-description",
        "La description de ce template doit commencer par « Template de section. ».",
      ],
    ]);
  });
  it("a mention placed further in the description does not count", async () => {
    const { sheet } = await exportSheet(
      inPage("Templates - Blocks", {
        description: "Le Loader. Template de bloc.",
      }),
    );
    expect(issuesFor(sheet, "template-description").length).toBe(1);
  });
  it("the mention of another level is reported", async () => {
    const { sheet } = await exportSheet(
      inPage("Templates - Pages", {
        description: "Template de bloc. Un écran complet.",
      }),
    );
    expect(sheet.meta.templateLevel).toBe("page");
    expect(issuesFor(sheet, "template-description")[0].message).toMatch(
      /Template de page\./,
    );
  });
  it("a mention outside the template pages is reported, without a level in the JSON", async () => {
    const { sheet } = await exportSheet(
      inPage("Feedback", { description: "Template de section. Un en-tête." }),
    );
    expect(!("templateLevel" in sheet.meta)).toBeTruthy();
    expect(sheet.meta.type).toBe("atom");
    expect(
      templateIssues(sheet).map((i: MockData) => [i.rule, i.message]),
    ).toStrictEqual([
      [
        "template-page",
        "Cette description annonce un template : ranger le composant dans la page Templates - Sections.",
      ],
    ]);
  });
  it("an ordinary component has neither a level nor a template issue", async () => {
    const { sheet } = await exportSheet(
      inPage("Actions", {
        name: "Button",
        description: "Le Button déclenche une action.",
      }),
    );
    expect(!("templateLevel" in sheet.meta)).toBeTruthy();
    expect(templateIssues(sheet)).toStrictEqual([]);
  });
  it("a component without a readable page is not a template", async () => {
    const { sheet } = await button();
    expect(!("templateLevel" in sheet.meta)).toBeTruthy();
    expect(templateIssues(sheet)).toStrictEqual([]);
  });
  it("a sub-component stored with the templates is not a template", async () => {
    const { sheet } = await exportSheet(
      inPage("Templates - Sections", {
        name: "_HeaderSkipLinks",
        description: "Les liens d'évitement du Header.",
      }),
    );
    expect(!("templateLevel" in sheet.meta)).toBeTruthy();
    expect(templateIssues(sheet)).toStrictEqual([]);
  });
  it("the issue reads « Template » and designates the component", async () => {
    const d = inPage("Templates - Blocks", { description: "Sans mention." });
    const { plugin } = await exportSheet(d);
    expect(plugin.__test.readableLocation("meta.templateLevel")).toBe(
      "Template",
    );
    const detail = await plugin.__test.extractDetail(d.selection[0]);
    const rank = detail.sheet.issues.findIndex(
      (i: MockData) => i.rule === "template-description",
    );
    expect(plain(detail.locations[rank].ids)).toStrictEqual(["S:200"]);
  });
  it("changing the level gives a patch and a changelog line", async () => {
    const { plugin } = await button();
    const previous = { meta: { name: "Header", templateLevel: "block" } };
    const next = { meta: { name: "Header", templateLevel: "section" } };
    expect(plugin.__test.changeLevel(previous, next)).toBe("patch");
    expect(
      plain(plugin.__test.classifyChanges(previous, next)).some(
        (c: MockData) =>
          c.category === "modified" &&
          c.text === "Niveau de template : block → section",
      ),
    ).toBeTruthy();
  });
  it("the pages and mentions of code.js follow 07-templates.md", async () => {
    const { TEMPLATE_PAGES } = (await button()).plugin.__test;
    expect(
      plain(TEMPLATE_PAGES).map((t: MockData) => [t.page, t.level, t.mention]),
    ).toStrictEqual(TEMPLATE_LEVELS);
    const doc = fs.readFileSync(
      path.join(DOCS, "regles", "07-templates.md"),
      "utf8",
    );
    for (const t of TEMPLATE_PAGES) {
      expect(
        doc.includes(t.page),
        t.page + " absent de 07-templates.md",
      ).toBeTruthy();
      expect(
        doc.includes("« " + t.mention + " »"),
        t.mention + " absent de 07-templates.md",
      ).toBeTruthy();
    }
  });
});

// ------------------------------------------------------------ check-sheet.mjs
describe("check-sheet.mjs", () => {
  const OUTLINE = path.join(
    DOCS,
    "b2c",
    "composants",
    "trame-fiche-composant.md",
  );
  const TEMPLATE_OUTLINE = path.join(
    DOCS,
    "b2c",
    "templates",
    "trame-fiche-template.md",
  );
  const instruction = (fs
    .readFileSync(OUTLINE, "utf8")
    .match(/^## Pour l'IA qui lit cette fiche\n+(.+)$/m) || [])[1];

  const LINK =
    "https://exemple.test/storybook/?path=/docs/components-button--button";
  const MINIMAL_JSON = {
    meta: {
      name: "Button",
      version: "1.2.0",
      tokensVersion: "2.0.0",
      codeVersion: "2.1.0",
      documentationLinks: [LINK],
    },
    api: {
      props: {
        state: { type: "enum", enum: ["default", "hover"], default: "default" },
        size: { type: "enum", enum: ["md", "lg"], default: "md" },
        showIcon: { type: "boolean", default: true },
      },
    },
    structure: {
      slots: { label: { as: "children", default: { text: "Label" } } },
    },
  };
  const TOKENS =
    "Utilise les design tokens de Canopée 2.0.0 ou d'une version plus récente.";
  const DECISION =
    "- **1.1.0 - 04/11/26.** Le libellé reste sur une seule ligne.";
  const sheet = (o: MockData = {}) =>
    [
      o.title || "# Button 1.2.0",
      "",
      o.tokens === undefined ? TOKENS : o.tokens,
      "",
      "## Règles selon les propriétés",
      "",
      "### size=lg",
      "",
      "Pour le grand format. " + (o.mention || "showIcon=true"),
      "",
      "## Code",
      "",
      "Storybook : [Button](" + (o.link === undefined ? LINK : o.link) + ").",
      "",
      "## Décisions",
      "",
      o.decision || DECISION,
      "",
      "## Points ouverts",
      "",
      o.openPoint ||
        "- Faut-il un état chargé ? En attendant : ne pas en afficher.",
      "",
      "## Pour l'IA qui lit cette fiche",
      "",
      o.instruction === undefined ? instruction : o.instruction,
      "",
    ].join("\n");

  // the sheet and its outline in a temporary folder, then the script run on them
  const check = (md: MockData, meta = {}, props = {}) => {
    const d = tempFolder("check-sheet");
    fs.copyFileSync(OUTLINE, path.join(d, "trame-fiche-composant.md"));
    fs.copyFileSync(TEMPLATE_OUTLINE, path.join(d, "trame-fiche-template.md"));
    fs.mkdirSync(path.join(d, "button"));
    fs.writeFileSync(path.join(d, "button", "button.md"), md);
    fs.writeFileSync(
      path.join(d, "button", "button.json"),
      JSON.stringify({
        ...MINIMAL_JSON,
        meta: { ...MINIMAL_JSON.meta, ...meta },
        api: { props: { ...MINIMAL_JSON.api.props, ...props } },
      }),
    );
    const r = spawnSync(
      "node",
      [
        path.join(SCRIPTS, "check-sheet.mjs"),
        path.join(d, "button", "button.md"),
        path.join(d, "button", "button.json"),
      ],
      { encoding: "utf8" },
    );
    return { code: r.status, output: r.stdout };
  };

  it("a correct sheet exits with 0", () => {
    const r = check(sheet());
    expect(r.code, r.output).toBe(0);
    expect(r.output).toMatch(/0 erreur\(s\)/);
  });
  it("a breakpoint=value mention is valid when the value is in meta.breakpoints, and needs no rule", () => {
    const withBreakpoint = {
      meta: { breakpoints: [0, 1024] },
    };
    const r = check(sheet({ mention: "breakpoint=1024" }), withBreakpoint.meta);
    expect(r.code, r.output).toBe(0);
    expect(r.output).not.toMatch(/breakpoint/);
    expect(r.output).toMatch(/1 erreur|0 erreur\(s\), 0 remarque/);
    const unknown = check(
      sheet({ mention: "breakpoint=768" }),
      withBreakpoint.meta,
    );
    expect(unknown.code).toBe(1);
    expect(unknown.output).toMatch(/Valeur inconnue du JSON : breakpoint=768/);
  });
  it("a template sheet reads the template outline, two levels above it", () => {
    const d = tempFolder("check-sheet");
    const folder = path.join(d, "bloc", "loader");
    fs.copyFileSync(TEMPLATE_OUTLINE, path.join(d, "trame-fiche-template.md"));
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, "loader.md"), sheet());
    fs.writeFileSync(
      path.join(folder, "loader.json"),
      JSON.stringify({
        ...MINIMAL_JSON,
        meta: {
          ...MINIMAL_JSON.meta,
          type: "template",
          templateLevel: "block",
        },
      }),
    );
    const run = () =>
      spawnSync(
        "node",
        [
          path.join(SCRIPTS, "check-sheet.mjs"),
          path.join(folder, "loader.md"),
          path.join(folder, "loader.json"),
        ],
        { encoding: "utf8" },
      );
    const found = run();
    expect(found.status, found.stdout).toBe(0);
    fs.rmSync(path.join(d, "trame-fiche-template.md"));
    expect(run().status).toBe(2);
  });
  it("a known template level passes, an unknown level exits with 1", () => {
    expect(
      check(sheet(), { type: "template", templateLevel: "block" }).code,
    ).toBe(0);
    const r = check(sheet(), { type: "template", templateLevel: "bloc" });
    expect(r.code).toBe(1);
    expect(r.output).toMatch(/ERREUR {4}Niveau de template inconnu : bloc/);
  });
  it("the template type and the level go together, otherwise exit 1", () => {
    for (const meta of [
      { templateLevel: "block" },
      { type: "atom", templateLevel: "block" },
      { type: "template" },
    ]) {
      const r = check(sheet(), meta);
      expect(r.code, JSON.stringify(meta)).toBe(1);
      expect(r.output).toMatch(
        /ERREUR {4}Un template a le type template et un templateLevel/,
      );
    }
  });
  it("the properties of a sub-component JSON in the same folder may be quoted", () => {
    const d = tempFolder("check-sheet");
    fs.copyFileSync(OUTLINE, path.join(d, "trame-fiche-composant.md"));
    fs.mkdirSync(path.join(d, "button"));
    const md = sheet({ mention: "type=number" });
    fs.writeFileSync(path.join(d, "button", "button.md"), md);
    fs.writeFileSync(
      path.join(d, "button", "button.json"),
      JSON.stringify(MINIMAL_JSON),
    );
    const run = () =>
      spawnSync(
        "node",
        [
          path.join(SCRIPTS, "check-sheet.mjs"),
          path.join(d, "button", "button.md"),
          path.join(d, "button", "button.json"),
        ],
        { encoding: "utf8" },
      );
    const without = run();
    expect(without.status).toBe(1);
    expect(without.stdout).toMatch(/Propriété inconnue du JSON : type=number/);
    fs.writeFileSync(
      path.join(d, "button", "_buttoncell.json"),
      JSON.stringify({
        api: {
          props: {
            type: { type: "enum", enum: ["text", "number"], default: "text" },
          },
        },
      }),
    );
    const withSub = run();
    expect(withSub.status, withSub.stdout).toBe(0);
    expect(withSub.stdout).not.toMatch(/type=/);
  });
  it("a property unknown to the JSON exits with 1, with the mention at fault", () => {
    const r = check(sheet({ mention: "couleur=rouge" }));
    expect(r.code).toBe(1);
    expect(r.output).toMatch(
      /ERREUR {4}Propriété inconnue du JSON : couleur=rouge/,
    );
  });
  it("a value unknown to the JSON exits with 1, with the known values", () => {
    const r = check(sheet({ mention: "size=xl" }));
    expect(r.code).toBe(1);
    expect(r.output).toMatch(
      /Valeur inconnue du JSON : size=xl \(valeurs : md, lg\)/,
    );
  });
  it("an absent instruction for the AI exits with 1", () => {
    const r = check(
      sheet({ instruction: "Une phrase qui n'est pas la consigne." }),
    );
    expect(r.code).toBe(1);
    expect(r.output).toMatch(
      /ERREUR {4}La consigne pour l'IA ne ferme pas la fiche, ou diffère de la trame/,
    );
  });
  it("the outline starts with the versioned title and the design tokens line", () => {
    const outline = fs.readFileSync(OUTLINE, "utf8");
    expect(outline).toMatch(/^# <Composant> <version>$/m);
    expect(outline).toMatch(
      /^Utilise les design tokens de Canopée <version des design tokens> ou d'une version plus récente\.$/m,
    );
    expect(outline).toMatch(/\*\*1\.2\.0 - 04\/11\/26\.\*\*/);
  });
  it("a title without the version of the JSON exits with 1", () => {
    const r = check(sheet({ title: "# Button" }));
    expect(r.code).toBe(1);
    expect(r.output).toMatch(
      /ERREUR {4}Le titre de la fiche n'est pas « # Button 1\.2\.0 »/,
    );
    expect(check(sheet({ title: "# Button 1.1.0" })).code).toBe(1);
  });
  it("an instruction placed elsewhere than at the end of the sheet exits with 1", () => {
    const block = "## Pour l'IA qui lit cette fiche\n\n" + instruction + "\n";
    const md = sheet()
      .replace(block, "")
      .replace("## Décisions", block + "\n## Décisions");
    const r = check(md);
    expect(r.code).toBe(1);
    expect(r.output).toMatch(
      /ERREUR {4}La consigne pour l'IA ne ferme pas la fiche/,
    );
  });
  it("the design tokens line absent, or of another version, exits with 1", () => {
    for (const tokens of [
      "",
      "Utilise les design tokens de Canopée 2.1.0 ou d'une version plus récente.",
      "Utilise les design tokens de Canopée 2.0.0.",
    ]) {
      const r = check(sheet({ tokens }));
      expect(r.code, tokens).toBe(1);
      expect(r.output).toMatch(
        /ERREUR {4}La ligne des design tokens ne suit pas le titre : « Utilise les design tokens de Canopée 2\.0\.0 ou d'une version plus récente\. »/,
      );
    }
  });
  it("a JSON without a design tokens version exits with 1", () => {
    const r = check(sheet(), { tokensVersion: undefined });
    expect(r.code).toBe(1);
    expect(r.output).toMatch(/ERREUR {4}JSON sans version des design tokens/);
  });
  it("a code version that is neither null nor x.y.z exits with 1", () => {
    for (const bad of [undefined, "3.1.0-rc.1", "next"]) {
      const r = check(sheet(), { codeVersion: bad });
      expect(r.code, String(bad)).toBe(1);
      expect(r.output).toMatch(/ERREUR {4}JSON avec une version du code/);
    }
    expect(check(sheet(), { codeVersion: null }).code).toBe(0);
  });
  it("a null design tokens version asks for the unpublished tokens line", () => {
    const unpublished =
      "Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.";
    const ok = check(sheet({ tokens: unpublished }), { tokensVersion: null });
    expect(ok.code, ok.output).toBe(0);
    expect(!/JSON sans version des design tokens/.test(ok.output)).toBeTruthy();
    for (const tokens of [
      "Utilise les design tokens de Canopée X.Y.Z ou d'une version plus récente.",
      "Utilise les design tokens de Canopée 2.0.0 ou d'une version plus récente.",
    ]) {
      const r = check(sheet({ tokens }), { tokensVersion: null });
      expect(r.code, tokens).toBe(1);
      expect(r.output).toMatch(
        /ERREUR {4}La ligne des design tokens ne suit pas le titre : « Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée\. »/,
      );
    }
  });
  it("a JSON without a version exits with 1, without an absurd title", () => {
    const r = check(sheet(), { version: null });
    expect(r.code).toBe(1);
    expect(r.output).toMatch(/ERREUR {4}JSON sans version$/m);
    expect(!/Le titre de la fiche/.test(r.output)).toBeTruthy();
  });
  it("a decision without a version and date at the start exits with 1", () => {
    for (const decision of [
      "- Le libellé reste sur une seule ligne.",
      "- **1.1.0.** Le libellé.",
      "- **1.1.0, 2026-11-04.** Le libellé.",
      "- **1.1.0 - 04/11/2026.** Le libellé.",
    ]) {
      const r = check(sheet({ decision }));
      expect(r.code, decision).toBe(1);
      expect(r.output).toMatch(
        /ERREUR {4}Décision sans « \*\*X\.Y\.Z - JJ\/MM\/AA\.\*\* » en tête/,
      );
    }
  });
  it("a decision dated from a version newer than the JSON exits with 1", () => {
    const r = check(sheet({ decision: "- **1.3.0 - 04/11/26.** Le libellé." }));
    expect(r.code).toBe(1);
    expect(r.output).toMatch(
      /ERREUR {4}Décision datée d'une version plus récente que le JSON \(1\.2\.0\)/,
    );
    expect(
      check(sheet({ decision: "- **1.2.0 - 04/11/26.** Le libellé." })).code,
    ).toBe(0);
  });
  it("a Décisions section that says « Aucun » exits with 0", () => {
    expect(check(sheet({ decision: "Aucun" })).code).toBe(0);
  });
  it("an open point without « En attendant : » exits with 1", () => {
    const r = check(sheet({ openPoint: "- Faut-il un état chargé ?" }));
    expect(r.code).toBe(1);
    expect(r.output).toMatch(
      /ERREUR {4}Point ouvert sans « En attendant : » : Faut-il un état chargé \?/,
    );
  });
  it("a documentation link of the JSON absent from the Code section exits with 1", () => {
    const r = check(sheet({ link: "https://exemple.test/autre-page" }));
    expect(r.code).toBe(1);
    expect(r.output).toMatch(
      /ERREUR {4}Lien de documentation du JSON absent de la rubrique Code : https:\/\/exemple\.test\/storybook/,
    );
  });
  it("a variant value without a rule is a remark, not an error", () => {
    const r = check(sheet().replace("### size=lg", "### autre titre"));
    expect(r.code, r.output).toBe(0);
    expect(r.output).toMatch(/REMARQUE {2}Pas de règle pour size=lg/);
  });
  it("numeric values and properties outside the nomenclature need no rule", () => {
    const r = check(
      sheet(),
      {},
      {
        value: { type: "enum", enum: ["0", "5", "10"], default: "0" },
        _animation: { type: "enum", enum: ["1", "2"], default: "1" },
        _mode: { type: "enum", enum: ["light", "dark"], default: "light" },
      },
    );
    expect(r.code, r.output).toBe(0);
    expect(r.output).toMatch(/0 remarque\(s\)/);
  });
});

// ------------------------------------------------------------ the versions
describe("The change level and the next version", () => {
  const tools = async () => (await button()).plugin.__test;
  // an editable copy of the real Button
  const copy = () => plain(real03());

  it("nothing changed: null", async () => {
    const { changeLevel } = await tools();
    expect(changeLevel(real03(), copy())).toBe(null);
  });
  it("do not count: position of the variants, issues, tool, format, meta.version, meta.tokensVersion, meta.codeVersion", async () => {
    const { changeLevel } = await tools();
    const b = copy();
    for (const v of b.variants)
      v.position = [v.position[0] + 100, v.position[1] + 100];
    b.issues = [];
    b._tool = "canopee-export-components 9.9.9";
    b.formatVersion = "0.9";
    b.meta.version = "3.0.0";
    b.meta.tokensVersion = "4.0.0";
    b.meta.codeVersion = "9.0.0";
    expect(changeLevel(real03(), b)).toBe(null);
  });
  it("property value added: minor", async () => {
    const { changeLevel } = await tools();
    const b = copy();
    b.api.props.hierarchy.enum.push("quaternary");
    expect(changeLevel(real03(), b)).toBe("minor");
  });
  it("property added, removed, renamed, or default value changed: minor", async () => {
    const { changeLevel } = await tools();
    const added = copy();
    added.api.props.nouvelle = { type: "boolean", default: false };
    const removed = copy();
    delete removed.api.props.disabled;
    const renamed = copy();
    renamed.api.props = Object.fromEntries(
      Object.entries(renamed.api.props).map(([k, v]) => [
        k === "colorScheme" ? "scheme" : k,
        v,
      ]),
    );
    const baseVariant = copy();
    baseVariant.api.props.hierarchy.default = "secondary";
    for (const b of [added, removed, renamed, baseVariant])
      expect(changeLevel(real03(), b)).toBe("minor");
  });
  it("properties reordered: minor, as the Changements tab says", async () => {
    const { changeLevel } = await tools();
    const b = copy();
    const { showRightIcon, showLeftIcon, _theme } = b.api.props;
    delete b.api.props.showRightIcon;
    delete b.api.props.showLeftIcon;
    delete b.api.props._theme;
    Object.assign(b.api.props, { showLeftIcon, showRightIcon, _theme });
    expect(changeLevel(real03(), b)).toBe("minor");
  });
  it("slot, layers, variant added or removed: minor", async () => {
    const { changeLevel } = await tools();
    const slot = copy();
    slot.structure.slots.label.default.text = "Autre";
    const layers = copy();
    layers.structure.trees[0].tree.pop();
    const removed = copy();
    removed.variants = removed.variants.slice(1);
    const added = copy();
    added.variants.push({
      values: { ...added.variants[0].values, state: "inconnu" },
      position: [0, 0],
    });
    for (const b of [slot, layers, removed, added])
      expect(changeLevel(real03(), b)).toBe("minor");
  });
  it("variants in another order, without a value added or removed: patch", async () => {
    const { changeLevel } = await tools();
    const b = copy();
    b.variants.reverse();
    expect(changeLevel(real03(), b)).toBe("patch");
  });
  it("token, style, text style, component, mode, documentation link: patch", async () => {
    const { changeLevel } = await tools();
    const token = copy();
    token.tokens["color/blue/900"] = { library: null, key: "k" };
    const style = copy();
    style.styles.default.root.background = { token: "color/blue/800" };
    const text = copy();
    text.textStyles["label/2/semibold"] = { library: null, key: "k" };
    const component = copy();
    component.components.Spinner = { library: null, key: "k" };
    const mode = copy();
    mode.modeCollections.Theme = { library: null, key: "k" };
    const alias = copy();
    alias.meta.documentationLinks = ["https://exemple.test/autre"];
    for (const b of [token, style, text, component, mode, alias])
      expect(changeLevel(real03(), b)).toBe("patch");
  });
  it("a minor level change wins over a patch", async () => {
    const { changeLevel } = await tools();
    const b = copy();
    b.tokens["color/blue/900"] = { library: null, key: "k" };
    b.api.props.hierarchy.enum.push("quaternary");
    expect(changeLevel(real03(), b)).toBe("minor");
  });
  it("nextVersion: major, minor, patch", async () => {
    const { nextVersion } = await tools();
    expect(nextVersion("1.2.3", "major")).toBe("2.0.0");
    expect(nextVersion("1.2.3", "minor")).toBe("1.3.0");
    expect(nextVersion("1.2.3", "patch")).toBe("1.2.4");
    expect(nextVersion("1.9.9", "minor")).toBe("1.10.0");
    expect(nextVersion("1.0.0", "unknown")).toBe(null);
    expect(nextVersion("pas une version", "minor")).toBe(null);
  });
  it("chooseVersion: first version, detected level, checkboxes, nothing changed", async () => {
    const { chooseVersion, analyzeVersion } = await tools();
    const first = analyzeVersion(null, real03());
    expect(plain(first)).toStrictEqual({
      first: true,
      current: null,
      level: null,
    });
    expect(chooseVersion(first, {}).version).toBe("1.0.0");
    expect(
      chooseVersion(first, { overhaul: true }).version,
      "no major at the first version",
    ).toBe("1.0.0");
    const base = copy();
    base.meta.version = "1.1.0";
    const b = copy();
    b.api.props.hierarchy.enum.push("quaternary");
    const minor = analyzeVersion(base, b);
    expect(plain(chooseVersion(minor, {}))).toStrictEqual({
      version: "1.2.0",
      level: "minor",
      first: false,
      none: false,
    });
    expect(chooseVersion(minor, { overhaul: true }).version).toBe("2.0.0");
    const nothing = analyzeVersion(base, copy());
    expect(plain(chooseVersion(nothing, {}))).toStrictEqual({
      version: "1.1.0",
      level: null,
      first: false,
      none: true,
    });
    expect(plain(chooseVersion(nothing, { sheetMd: true }))).toStrictEqual({
      version: "1.1.1",
      level: "patch",
      first: false,
      none: false,
    });
    expect(
      chooseVersion(nothing, { overhaul: true, sheetMd: true }).version,
    ).toBe("2.0.0");
    expect(plain(chooseVersion(minor, { keep: true }))).toStrictEqual({
      version: "1.1.0",
      level: null,
      first: false,
      none: false,
      kept: true,
    });
    expect(
      chooseVersion(minor, { keep: true, overhaul: true }).version,
      "garder l'emporte",
    ).toBe("1.1.0");
    expect(chooseVersion(first, { keep: true }).version).toBe("1.0.0");
    expect(
      analyzeVersion(copy(), copy()).current,
      "a base without a version restarts from 1.0.0",
    ).toBe("1.0.0");
  });
});

describe("The version level and the lines of the changelog", () => {
  const tools = async () => (await button()).plugin.__test;
  const copy = () => plain(real03());
  // the text lines (the style groups have no text), with their category
  const lines = async (a: MockData, b: MockData) =>
    plain((await tools()).classifyChanges(a, b))
      .filter((c: MockData) => c.title === undefined)
      .map((c: MockData) => c.category + " : " + c.text);

  it("a breakpoint moved from api.props to meta.breakpoints is not a change, a new breakpoint is", async () => {
    const { classifyChanges, changeLevel } = await tools();
    const before = copy();
    before.api.props.breakpoint = {
      type: "enum",
      enum: ["1024", "0"],
      default: "1024",
    };
    const after = copy();
    after.meta.breakpoints = [0, 1024];
    expect(plain(classifyChanges(before, after))).toStrictEqual([]);
    expect(changeLevel(before, after)).toBe(null);
    const wider = copy();
    wider.meta.breakpoints = [0, 768, 1024];
    expect(await lines(after, wider)).toStrictEqual([
      "added : Breakpoint ajouté : 768",
    ]);
  });
  it("invariant: when the level is not null, the changelog has at least one line", async () => {
    const { changeLevel, changelogEntry } = await tools();
    const modifications = {
      "valeur de propriété ajoutée": (b: MockData) =>
        b.api.props.hierarchy.enum.push("quaternary"),
      "valeurs de propriété dans un autre ordre": (b: MockData) =>
        b.api.props.hierarchy.enum.reverse(),
      "type de propriété changé": (b: MockData) => {
        b.api.props.disabled.type = "boolean";
      },
      "propriété rebranchée": (b: MockData) => {
        b.api.props.disabled.controls = [
          { layer: "autre", attribute: "visible" },
        ];
      },
      "slot rebranché": (b: MockData) => {
        b.structure.slots.label.as = "title";
      },
      "variantes dans un autre ordre": (b: MockData) => b.variants.reverse(),
      "variante retirée": (b: MockData) => {
        b.variants = b.variants.slice(1);
      },
      "style de texte ajouté": (b: MockData) => {
        b.textStyles["label/2/semibold"] = { library: null, key: "k" };
      },
      "composant imbriqué retiré": (b: MockData) => {
        delete b.components["icon/account-balance"];
      },
      "collection de modes ajoutée": (b: MockData) => {
        b.modeCollections.Theme = { library: null, key: "k" };
      },
      "lien de documentation": (b: MockData) => {
        b.meta.documentationLinks = ["https://exemple.test/autre"];
      },
      "composant renommé": (b: MockData) => {
        b.meta.name = "Bouton";
      },
      "style d'une variante": (b: MockData) => {
        b.styles.default.root.background = { token: "color/blue/800" };
      },
      layers: (b: MockData) => {
        b.structure.trees[0].tree.pop();
      },
      "champ racine inconnu": (b: MockData) => {
        b.unknownField = { fresh: true };
      },
      "champ inconnu dans meta": (b: MockData) => {
        b.meta.unknownField = "x";
      },
    };
    expect(Object.keys(modifications).length >= 10).toBeTruthy();
    for (const [name, modify] of Object.entries(modifications)) {
      const b = copy();
      modify(b);
      const level = changeLevel(real03(), b);
      expect(level, name + ": the level should detect the change").not.toBe(
        null,
      );
      const e = plain(changelogEntry(real03(), b));
      expect(
        e.added.length + e.modified.length + e.removed.length > 0,
        name + ": level " + level + " without a changelog line",
      ).toBeTruthy();
    }
    // the unknown field does raise the version, and goes through the safety net
    const b = copy();
    b.unknownField = 1;
    expect(changeLevel(real03(), b)).toBe("patch");
    expect(plain(changelogEntry(real03(), b)).modified).toStrictEqual([
      "Autre changement dans le JSON",
    ]);
  });
  it("the library, the key of the component, the key and the library of the indexes do not change the level", async () => {
    const { changeLevel } = await tools();
    const meta = copy();
    meta.meta.library = "Autre librairie";
    meta.meta.figmaKey = "other-key";
    const index = copy();
    for (const field of [
      "tokens",
      "textStyles",
      "components",
      "modeCollections",
    ]) {
      for (const entry of Object.values<MockData>(index[field])) {
        entry.key = "other-" + entry.key;
        entry.library = "Autre librairie";
      }
    }
    const readToken = copy();
    readToken.tokens["color/blue/700"].key = "other";
    readToken.tokens["color/blue/700"].library = "Autre";
    for (const b of [meta, index, readToken])
      expect(changeLevel(real03(), b)).toBe(null);
  });
  it("two groupings of the same effective styles: null level, and a real style change is seen", async () => {
    const { changeLevel } = await tools();
    const variants = [{ values: { size: "a" } }, { values: { size: "b" } }];
    const sheet = (styles: MockData) => ({ variants, styles });
    const onA = sheet({
      default: { when: { size: "a" }, root: { background: { token: "x" } } },
      overrides: [
        {
          when: { size: "b" },
          styles: { root: { background: { token: "y" } } },
        },
      ],
    });
    const onB = sheet({
      default: { when: { size: "b" }, root: { background: { token: "y" } } },
      overrides: [
        {
          when: { size: "a" },
          styles: { root: { background: { token: "x" } } },
        },
      ],
    });
    expect(changeLevel(onA, onB)).toBe(null);
    expect(changeLevel(onB, onA)).toBe(null);
    const other = sheet({
      default: { when: { size: "a" }, root: { background: { token: "x" } } },
      overrides: [
        {
          when: { size: "b" },
          styles: { root: { background: { token: "z" } } },
        },
      ],
    });
    expect(changeLevel(onA, other)).toBe("patch");
    // the order of the variants does not lose the link between a variant and its styles
    const inverse = {
      variants: variants.slice().reverse(),
      styles: onA.styles,
    };
    expect(
      changeLevel(onA, inverse),
      "the order alone is a patch, the styles follow their variant",
    ).toBe("patch");
  });
  it("Propriété <k>, ordre des valeurs modifié", async () => {
    const b = copy();
    b.api.props.hierarchy.enum.reverse();
    expect(await lines(real03(), b)).toStrictEqual([
      "modified : Propriété hierarchy, ordre des valeurs modifié",
    ]);
  });
  it("Propriété <k> modifiée: only when no other line quotes it", async () => {
    const single = copy();
    single.api.props.disabled.type = "boolean";
    expect(await lines(real03(), single)).toStrictEqual([
      "modified : Propriété disabled modifiée",
    ]);
    const quoted = copy();
    quoted.api.props.disabled.default = "true";
    quoted.api.props.disabled.type = "boolean";
    expect(await lines(real03(), quoted)).toStrictEqual([
      "modified : Propriété disabled, valeur par défaut : false → true",
    ]);
  });
  it("Slot <k> modifié: only when no other line quotes it", async () => {
    const only = copy();
    only.structure.slots.label.as = "title";
    expect(await lines(real03(), only)).toStrictEqual([
      "modified : Slot label modifié",
    ]);
    const quotes = copy();
    quotes.structure.slots.label.as = "title";
    quotes.structure.slots.label.default.text = "Autre";
    expect(await lines(real03(), quotes)).toStrictEqual([
      "modified : Slot label, texte par défaut : Label → Autre",
    ]);
  });
  it("Ordre des variantes modifié", async () => {
    const b = copy();
    b.variants.reverse();
    expect(await lines(real03(), b)).toStrictEqual([
      "modified : Ordre des variantes modifié",
    ]);
    const removed = copy();
    removed.variants = removed.variants.slice(1);
    expect(
      !(await lines(real03(), removed)).some((l: string) =>
        /Ordre des variantes/.test(l),
      ),
      "a removed variant does not change the order of the others",
    ).toBeTruthy();
  });
  it("text styles, nested components and mode collections: additions and removals, singular and plural", async () => {
    const one = copy();
    one.textStyles["label/2/semibold"] = { library: null, key: "k" };
    one.components.Spinner = { library: null, key: "k" };
    one.modeCollections.Theme = { library: null, key: "k" };
    expect(await lines(real03(), one)).toStrictEqual([
      "added : Style de texte ajouté : label/2/semibold",
      "added : Composant imbriqué ajouté : Spinner",
      "added : Collection de modes ajoutée : Theme",
    ]);
    expect(await lines(one, real03())).toStrictEqual([
      "removed : Style de texte retiré : label/2/semibold",
      "removed : Composant imbriqué retiré : Spinner",
      "removed : Collection de modes retirée : Theme",
    ]);
    const pad2 = copy();
    pad2.textStyles.a = { library: null, key: "k" };
    pad2.textStyles.b = { library: null, key: "k" };
    pad2.components.A = { library: null, key: "k" };
    pad2.components.B = { library: null, key: "k" };
    pad2.modeCollections.A = { library: null, key: "k" };
    pad2.modeCollections.B = { library: null, key: "k" };
    expect(await lines(real03(), pad2)).toStrictEqual([
      "added : Styles de texte ajoutés : a, b",
      "added : Composants imbriqués ajoutés : A, B",
      "added : Collections de modes ajoutées : A, B",
    ]);
    expect(await lines(pad2, real03())).toStrictEqual([
      "removed : Styles de texte retirés : a, b",
      "removed : Composants imbriqués retirés : A, B",
      "removed : Collections de modes retirées : A, B",
    ]);
  });
  it("Lien de documentation modifié, and Composant renommé : <ancien> → <nouveau>", async () => {
    const b = copy();
    b.meta.documentationLinks = ["https://exemple.test/autre"];
    expect(await lines(real03(), b)).toStrictEqual([
      "modified : Lien de documentation modifié",
    ]);
    const c = copy();
    c.meta.name = "Bouton";
    expect(await lines(real03(), c)).toStrictEqual([
      "modified : Composant renommé : Button → Bouton",
    ]);
  });
  it("Autre changement dans le JSON: safety net when nothing else says it, and only with a previous sheet", async () => {
    const { classifyChanges } = await tools();
    const b = copy();
    b.unknownField = 1;
    expect(await lines(real03(), b)).toStrictEqual([
      "modified : Autre changement dans le JSON",
    ]);
    expect(
      plain(classifyChanges(null, b)).filter(
        (c: MockData) => c.text === "Autre changement dans le JSON",
      ),
      "first version: no safety net",
    ).toStrictEqual([]);
    const withUnknown = copy();
    withUnknown.unknownField = 1;
    withUnknown.meta.name = "Bouton";
    expect(
      !(await lines(real03(), withUnknown)).some((l: string) =>
        /Autre changement/.test(l),
      ),
      "another line removes the need for the safety net",
    ).toBeTruthy();
    const excluded = copy();
    excluded.issues = [];
    excluded.variants.forEach((v: MockData) => {
      v.position = [0, 0];
    });
    expect(
      !(await lines(real03(), excluded)).some((l: string) =>
        /Autre changement/.test(l),
      ),
      "what does not count does not trigger the safety net",
    ).toBeTruthy();
  });
});

describe("The code version", () => {
  const tools = async () => (await button()).plugin.__test;
  const tags = (names: string[]) => ({
    versions: async () => names,
    paths: async () => new Set<string>(),
  });
  it("the highest stable version, without rc, next or other tags", async () => {
    const { computeCodeVersion } = await tools();
    const r = await computeCodeVersion(
      tags(["2.9.0", "3.1.0-rc.1", "next", "3.0.10", "3.0.2", "1.0.0", "v4.0.0"]),
    );
    expect(plain(r)).toStrictEqual({ version: "3.0.10", issues: [] });
  });
  it("GitHub fails: null and a warning on meta.codeVersion", async () => {
    const { computeCodeVersion } = await tools();
    const r = await computeCodeVersion({
      versions: async () => {
        throw new Error("réseau");
      },
      paths: async () => new Set<string>(),
    });
    expect(plain(r)).toStrictEqual({
      version: null,
      issues: [
        {
          level: "warning",
          rule: "code-version-unreachable",
          where: "meta.codeVersion",
          message:
            "GitHub ne répond pas : la version du code n'a pas pu être calculée.",
        },
      ],
    });
  });
  it("the GitHub limit (403 or 429) has its own rule", async () => {
    const { computeCodeVersion } = await tools();
    const r = await computeCodeVersion({
      versions: async () => {
        throw Object.assign(new Error("limite"), { status: 429 });
      },
      paths: async () => new Set<string>(),
    });
    expect(r.version).toBe(null);
    expect(r.issues[0].rule).toBe("code-version-github-limit");
    expect(r.issues[0].where).toBe("meta.codeVersion");
  });
  it("no valid tag: null and a warning", async () => {
    const { computeCodeVersion } = await tools();
    const r = await computeCodeVersion(tags(["next", "3.1.0-rc.1"]));
    expect(plain(r)).toStrictEqual({
      version: null,
      issues: [
        {
          level: "warning",
          rule: "code-version",
          where: "meta.codeVersion",
          message:
            "Aucune version publiée de Canopée : la version du code n'a pas pu être calculée.",
        },
      ],
    });
  });
  it("codeVersion does not change the design version", async () => {
    const { changeLevel } = await tools();
    const a = plain((await button()).sheet);
    const b = plain((await button()).sheet);
    a.meta.codeVersion = "3.0.0";
    b.meta.codeVersion = "4.0.0";
    expect(changeLevel(a, b)).toBe(null);
  });
  it("the export fills codeVersion, right after tokensVersion", async () => {
    const { msg } = await generate();
    const meta = JSON.parse(msg.json).meta;
    const keys = Object.keys(meta);
    expect(keys[keys.indexOf("tokensVersion") + 1]).toBe("codeVersion");
    expect(meta.codeVersion).toBe("2.1.0");
  });
});

describe("The design tokens version", () => {
  const tools = async () => (await button()).plugin.__test;
  // a reader that serves the tokens files provided, in disorder, and counts the reads
  const reader = (tags: string[], files: MockData) => {
    const readOnes: MockData[] = [];
    return {
      readOnes,
      versions: async () => tags,
      paths: async (tag: string) => {
        readOnes.push(tag);
        return new Set(files[tag]);
      },
    };
  };
  const inputs = {
    tokens: { "color/blue/700": {}, "spacing/16": {} },
    textStyles: { "label/1/semibold": {} },
  };

  it("publishedPaths: sets, sources, nested groups, without the dollar keys", async () => {
    const { publishedPaths } = await tools();
    const doc = tokensFile([
      "color.blue.700",
      "color.white",
      "typographie.label.1.semibold",
    ]);
    expect([...publishedPaths(plain(doc))].sort()).toStrictEqual([
      "color.blue.700",
      "color.white",
      "typography.label.1.semibold",
    ]);
  });
  it("requiredTokens: color/blue/700 gives color.blue.700, a text style lives under typography", async () => {
    const { requiredTokens } = await tools();
    expect(
      plain(
        requiredTokens(inputs.tokens, inputs.textStyles).map(
          (r: MockData) => r.path,
        ),
      ),
    ).toStrictEqual([
      "color.blue.700",
      "spacing.16",
      "typography.label.1.semibold",
    ]);
  });
  it("the first version that contains all the tokens, text styles included", async () => {
    const { computeTokensVersion } = await tools();
    const allPaths = [
      "color.blue.700",
      "spacing.16",
      "typography.label.1.semibold",
    ];
    const l = reader(["2.2.0", "2.1.0", "2.0.0"], {
      "2.0.0": ["color.blue.700", "spacing.16"],
      "2.1.0": allPaths,
      "2.2.0": allPaths,
    });
    const r = await computeTokensVersion(inputs, l);
    expect(plain(r)).toStrictEqual({ version: "2.1.0", issues: [] });
    expect(
      l.readOnes,
      "versions read in order, stopping at the first that fits",
    ).toStrictEqual(["2.0.0", "2.1.0"]);
  });
  it("only the X.Y.Z versions from 2.0.0 count: no candidates, no component tags, no 1.x", async () => {
    const { computeTokensVersion } = await tools();
    const allPaths = [
      "color.blue.700",
      "spacing.16",
      "typography.label.1.semibold",
    ];
    const l = reader(["slash/3.0.0", "2.0.0-RC.1", "1.8.0", "2.0.0"], {
      "1.8.0": allPaths,
      "2.0.0-RC.1": allPaths,
      "slash/3.0.0": allPaths,
      "2.0.0": allPaths,
    });
    expect((await computeTokensVersion(inputs, l)).version).toBe("2.0.0");
    expect(l.readOnes).toStrictEqual(["2.0.0"]);
  });
  it("a numeric sort: 2.10.0 comes after 2.9.0", async () => {
    const { computeTokensVersion } = await tools();
    const l = reader(["2.10.0", "2.9.0"], {
      "2.9.0": [],
      "2.10.0": ["color.blue.700", "spacing.16", "typography.label.1.semibold"],
    });
    expect((await computeTokensVersion(inputs, l)).version).toBe("2.10.0");
  });
  it("a text style absent from the tokens file prevents the version", async () => {
    const { computeTokensVersion } = await tools();
    const l = reader(["2.0.0"], { "2.0.0": ["color.blue.700", "spacing.16"] });
    const r = plain(await computeTokensVersion(inputs, l));
    expect(r.version).toBe(null);
    expect(r.issues).toStrictEqual([
      {
        level: "info",
        rule: "token-unpublished",
        where: "textStyles.label/1/semibold",
        message:
          "Token absent de toutes les versions publiées de Canopée : label/1/semibold.",
      },
    ]);
  });
  it("a token present in no published version: one issue per token, version null", async () => {
    const { computeTokensVersion } = await tools();
    const l = reader(["2.1.0", "2.0.0"], {
      "2.0.0": ["spacing.16", "typography.label.1.semibold"],
      "2.1.0": ["spacing.16", "typography.label.1.semibold"],
    });
    const r = plain(await computeTokensVersion(inputs, l));
    expect(r.version).toBe(null);
    expect(r.issues).toStrictEqual([
      {
        level: "info",
        rule: "token-unpublished",
        where: "tokens.color/blue/700",
        message:
          "Token absent de toutes les versions publiées de Canopée : color/blue/700.",
      },
    ]);
  });
  it("each token exists somewhere, but no version brings them together: dedicated issue, version null", async () => {
    const { computeTokensVersion } = await tools();
    const l = reader(["2.1.0", "2.0.0"], {
      "2.0.0": ["color.blue.700", "spacing.16"],
      "2.1.0": ["spacing.16", "typography.label.1.semibold"],
    });
    const r = plain(await computeTokensVersion(inputs, l));
    expect(r.version).toBe(null);
    expect(r.issues.map((i: MockData) => i.rule)).toStrictEqual([
      "tokens-no-common-version",
    ]);
  });
  it("GitHub does not answer: tokens-unreachable issue, version null", async () => {
    const { computeTokensVersion } = await tools();
    const l = {
      versions: async () => {
        throw new Error("Failed to fetch");
      },
      paths: async () => new Set(),
    };
    const r = plain(await computeTokensVersion(inputs, l));
    expect(r).toStrictEqual({
      version: null,
      issues: [
        {
          level: "warning",
          rule: "tokens-unreachable",
          where: "meta.tokensVersion",
          message:
            "GitHub ne répond pas : la version des design tokens n'a pas pu être calculée.",
        },
      ],
    });
    const l2 = {
      versions: async () => ["2.0.0"],
      paths: async () => {
        throw new Error("GitHub 500");
      },
    };
    expect((await computeTokensVersion(inputs, l2)).issues[0].rule).toBe(
      "tokens-unreachable",
    );
  });
  it("no version published from 2.0.0: GitHub unreachable for the computation", async () => {
    const { computeTokensVersion } = await tools();
    const r = await computeTokensVersion(
      inputs,
      reader(["1.8.0", "slash/3.0.0"], {}),
    );
    expect(r.version).toBe(null);
    expect(r.issues[0].rule).toBe("tokens-unreachable");
  });
  it("a component without a token or text style: 2.0.0, without calling GitHub", async () => {
    const { computeTokensVersion } = await tools();
    const l = {
      versions: async () => {
        throw new Error("ne doit pas être appelé");
      },
      paths: async () => {
        throw new Error("ne doit pas être appelé");
      },
    };
    expect(
      plain(await computeTokensVersion({ tokens: {}, textStyles: {} }, l)),
    ).toStrictEqual({ version: "2.0.0", issues: [] });
  });
  it("the plugin reads GitHub read only: list of tags, then one file per version, kept for the session", async () => {
    const doc = buttonDocument();
    const p = createFakePlugin(doc);
    await p.send({ type: "ui-ready" });
    await p.send({ type: "generate" });
    await p.send({ type: "generate" });
    const files = doc.network.calls.filter(
      (u: string) =>
        u.startsWith("https://raw.githubusercontent.com/") &&
        u.endsWith(".resolver.json"),
    );
    expect(
      files.map((u: string) => u.split("/")[5]),
      "each file is read once per session",
    ).toStrictEqual(["2.0.0", "2.1.0"]);
    expect(
      doc.network.calls.filter((u: string) =>
        u.startsWith("https://api.github.com/"),
      ).length,
      "the list of versions is kept for the session",
    ).toBe(1);
    expect(
      doc.network.calls.every((u: string) =>
        /^https:\/\/(api\.github\.com|raw\.githubusercontent\.com)\//.test(u),
      ),
    ).toBeTruthy();
  });
  // the real GitHub reader, on a fake network, with a timeout of a few milliseconds
  const ALL = ["color.blue.700", "spacing.16", "typography.label.1.semibold"];
  const readerOverNetwork = async (network: MockData, timeout = 1000) => {
    const doc = buttonDocument();
    doc.network = network;
    const p = createFakePlugin(doc);
    return p.__test.createGitHubReader(timeout);
  };
  it("a tag whose file answers 404 is ignored: the next tag is tried", async () => {
    const { computeTokensVersion } = await tools();
    const l = await readerOverNetwork(
      fakeNetwork({
        tags: ["2.1.0", "2.0.0"],
        files: { "2.1.0": tokensFile(ALL) },
      }),
    );
    expect(plain(await computeTokensVersion(inputs, l))).toStrictEqual({
      version: "2.1.0",
      issues: [],
    });
    const l2 = {
      versions: async () => ["2.0.0", "2.1.0"],
      paths: async (tag: string) => {
        if (tag === "2.0.0")
          throw Object.assign(new Error("GitHub 404"), { status: 404 });
        return new Set(ALL);
      },
    };
    expect(plain(await computeTokensVersion(inputs, l2))).toStrictEqual({
      version: "2.1.0",
      issues: [],
    });
  });
  it("all tags answer 404: tokens-no-file issue", async () => {
    const { computeTokensVersion } = await tools();
    const l = await readerOverNetwork(
      fakeNetwork({ tags: ["2.1.0", "2.0.0"], files: {} }),
    );
    const r = plain(await computeTokensVersion(inputs, l));
    expect(r).toStrictEqual({
      version: null,
      issues: [
        {
          level: "warning",
          rule: "tokens-no-file",
          where: "meta.tokensVersion",
          message:
            "Aucune version publiée de Canopée ne contient le fichier de design tokens.",
        },
      ],
    });
  });
  it("a 403 or 429 status: tokens-github-limit issue, not tokens-unreachable", async () => {
    const { computeTokensVersion } = await tools();
    for (const status of [403, 429]) {
      const l = await readerOverNetwork(fakeNetwork({ status }));
      const r = plain(await computeTokensVersion(inputs, l));
      expect(r).toStrictEqual({
        version: null,
        issues: [
          {
            level: "warning",
            rule: "tokens-github-limit",
            where: "meta.tokensVersion",
            message:
              "GitHub limite les appels depuis ce poste : la version des design tokens n'a pas pu être calculée. Réessayer plus tard.",
          },
        ],
      });
    }
    // the limit can also hit the file of a tag
    const l2 = {
      versions: async () => ["2.0.0"],
      paths: async () => {
        throw Object.assign(new Error("GitHub 403"), { status: 403 });
      },
    };
    expect((await computeTokensVersion(inputs, l2)).issues[0].rule).toBe(
      "tokens-github-limit",
    );
  });
  it("another status, or a fetch with no answer after the timeout: tokens-unreachable", async () => {
    const { computeTokensVersion } = await tools();
    const l500 = await readerOverNetwork(fakeNetwork({ status: 500 }));
    expect((await computeTokensVersion(inputs, l500)).issues[0].rule).toBe(
      "tokens-unreachable",
    );
    const start = Date.now();
    const mute = await readerOverNetwork(fakeNetwork({ mute: true }), 20);
    const r = plain(await computeTokensVersion(inputs, mute));
    expect(r.version).toBe(null);
    expect(r.issues.map((i: MockData) => i.rule)).toStrictEqual([
      "tokens-unreachable",
    ]);
    expect(Date.now() - start < 2000, "the delay cuts the wait").toBeTruthy();
  });
  it("the bridge script calls no network", () => {
    const code = bridgeCode();
    expect(!/fetch\(|github/i.test(code)).toBeTruthy();
  });
  it("manifest: the two GitHub domains, with their reason in French", () => {
    const m = JSON.parse(
      fs.readFileSync(path.join(PLUGIN, "manifest.json"), "utf8"),
    );
    expect(m.networkAccess.allowedDomains).toStrictEqual([
      "https://api.github.com",
      "https://raw.githubusercontent.com",
    ]);
    expect(m.networkAccess.reasoning).toMatch(/lecture seule/);
  });
});

describe("The version in the plugin", () => {
  const NS = "canopee_sheets";
  const variantSet = (doc: MockData) => doc.nodes[1];
  const generatedPlugin = async (doc = buttonDocument()) => {
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    return { doc, p, msg: p.lastMessage() };
  };
  const exported = async (doc?: MockData) => {
    const r = await generatedPlugin(doc);
    await r.p.send({ type: "record-export", id: "S:100" });
    return r;
  };

  it("first export: version 1.0.0 and tokens 2.1.0 in the JSON, no base", async () => {
    const { doc, msg } = await generatedPlugin();
    expect(variantSet(doc).getSharedPluginData(NS, "export")).toBe("");
    expect(plain(msg.version)).toStrictEqual({
      first: true,
      none: false,
      current: null,
      version: "1.0.0",
      level: null,
      detected: null,
      tokensVersion: "2.1.0",
      tokensUnpublished: 0,
      kept: false,
      next: null,
    });
    const sheet = JSON.parse(msg.json);
    expect(sheet.meta.version).toBe("1.0.0");
    expect(sheet.meta.tokensVersion).toBe("2.1.0");
    expect(Object.keys(sheet.meta).slice(0, 3)).toStrictEqual([
      "name",
      "version",
      "tokensVersion",
    ]);
  });
  it("the generation writes nothing: only an export updates the base", async () => {
    const { doc } = await generatedPlugin();
    expect(variantSet(doc).getSharedPluginData(NS, "export")).toBe("");
  });
  it("export: the minified JSON is written in the component set, under canopee_sheets / export", async () => {
    const { doc, msg } = await exported();
    const base = variantSet(doc).getSharedPluginData(NS, "export");
    expect(base).toBe(JSON.stringify(JSON.parse(msg.json)));
    expect(!base.includes("\n"), "minified").toBeTruthy();
    expect(JSON.parse(base).meta.version).toBe("1.0.0");
  });
  it("no date in the shared base, nor in the JSON", async () => {
    const { doc } = await exported();
    expect(
      !/\d{4}-\d{2}-\d{2}/.test(
        variantSet(doc).getSharedPluginData(NS, "export"),
      ),
    ).toBeTruthy();
  });
  it("same component exported again: no change since 1.0.0, version unchanged", async () => {
    const { p } = await exported();
    await p.send({ type: "generate" });
    const m = p.lastMessage();
    expect(plain(m.version)).toStrictEqual({
      first: false,
      none: true,
      current: "1.0.0",
      version: "1.0.0",
      level: null,
      detected: null,
      tokensVersion: "2.1.0",
      tokensUnpublished: 0,
      kept: false,
      next: null,
    });
    expect(JSON.parse(m.json).meta.version).toBe("1.0.0");
  });
  it("a property value added: 1.1.0, minor", async () => {
    const { doc, p } = await exported();
    doc.nodes[1].componentPropertyDefinitions.hierarchy.variantOptions.push(
      "secondary",
    );
    await p.send({ type: "generate" });
    const m = p.lastMessage();
    expect(m.version.version).toBe("1.1.0");
    expect(m.version.level).toBe("minor");
    expect(JSON.parse(m.json).meta.version).toBe("1.1.0");
  });
  it("a default text changes a slot: minor, and the change sentences are sent", async () => {
    const { doc, p } = await exported();
    doc.nodes[1].componentPropertyDefinitions["label#1:1"].defaultValue =
      "Libellé";
    await p.send({ type: "generate" });
    const m = p.lastMessage();
    expect(m.version.version).toBe("1.1.0");
    expect(plain(m.changes.sentences)).toStrictEqual([
      "Slot label, texte par défaut : Label → Libellé",
    ]);
  });
  it("a documentation link modified: 1.0.1, patch", async () => {
    const { doc, p } = await exported();
    doc.nodes[1].documentationLinks = [{ uri: "https://exemple.test/autre" }];
    await p.send({ type: "generate" });
    const m = p.lastMessage();
    expect(m.version.version).toBe("1.0.1");
    expect(m.version.level).toBe("patch");
  });
  it("Refonte complète checkbox: major, and the JSON follows the chosen version", async () => {
    const { p } = await exported();
    await p.send({ type: "generate" });
    await p.send({
      type: "choose-version",
      id: "S:100",
      overhaul: true,
      sheetMd: false,
    });
    const m = p.lastMessage();
    expect(m.type).toBe("version");
    expect(m.version.version).toBe("2.0.0");
    expect(m.version.level).toBe("major");
    expect(JSON.parse(m.json).meta.version).toBe("2.0.0");
    await p.send({
      type: "choose-version",
      id: "S:100",
      overhaul: false,
      sheetMd: false,
    });
    expect(p.lastMessage().version.version).toBe("1.0.0");
  });
  it("Fiche md modifiée checkbox: patch when nothing changed", async () => {
    const { p } = await exported();
    await p.send({ type: "generate" });
    await p.send({
      type: "choose-version",
      id: "S:100",
      overhaul: false,
      sheetMd: true,
    });
    const m = p.lastMessage();
    expect(m.version.version).toBe("1.0.1");
    expect(JSON.parse(m.json).meta.version).toBe("1.0.1");
  });
  it("answer Non, garder: the current version despite a change, and the base is replaced at export", async () => {
    const { doc, p } = await exported();
    doc.nodes[1].componentPropertyDefinitions.hierarchy.variantOptions.push(
      "secondary",
    );
    await p.send({ type: "generate" });
    expect(p.lastMessage().version.version).toBe("1.1.0");
    expect(p.lastMessage().version.next).toBe("1.1.0");
    await p.send({
      type: "choose-version",
      id: "S:100",
      keep: false,
      overhaul: true,
      sheetMd: false,
    });
    expect(
      p.lastMessage().version.next,
      "the Oui answer announces the major when the redesign is ticked",
    ).toBe("2.0.0");
    await p.send({
      type: "choose-version",
      id: "S:100",
      keep: true,
      overhaul: false,
      sheetMd: false,
    });
    const m = p.lastMessage();
    expect(m.version.version).toBe("1.0.0");
    expect(m.version.kept).toBe(true);
    expect(m.version.detected).toBe("minor");
    expect(JSON.parse(m.json).meta.version).toBe("1.0.0");
    await p.send({ type: "record-export", id: "S:100" });
    const base = JSON.parse(variantSet(doc).getSharedPluginData(NS, "export"));
    expect(base.meta.version).toBe("1.0.0");
    expect(
      base.api.props.hierarchy.enum.includes("secondary"),
      "the base contains the change",
    ).toBeTruthy();
    await p.send({ type: "generate" });
    expect(
      p.lastMessage().version.none,
      "the kept change no longer counts at the next export",
    ).toBe(true);
  });
  it("at the first version, the Refonte complète checkbox changes nothing", async () => {
    const { p } = await generatedPlugin();
    await p.send({
      type: "choose-version",
      id: "S:100",
      overhaul: true,
      sheetMd: false,
    });
    expect(p.lastMessage().version.version).toBe("1.0.0");
  });
  it("a version choice for another component is ignored", async () => {
    const { p } = await generatedPlugin();
    const before = p.messages.length;
    await p.send({ type: "choose-version", id: "other:1", overhaul: true });
    expect(p.messages.length).toBe(before);
  });
  it("the export writes the JSON of the chosen version, and the next generation starts from this version", async () => {
    const { doc, p } = await generatedPlugin();
    await p.send({ type: "record-export", id: "S:100" });
    await p.send({ type: "generate" });
    await p.send({ type: "choose-version", id: "S:100", overhaul: true });
    await p.send({ type: "record-export", id: "S:100" });
    expect(
      JSON.parse(variantSet(doc).getSharedPluginData(NS, "export")).meta
        .version,
    ).toBe("2.0.0");
    await p.send({ type: "generate" });
    expect(p.lastMessage().version.current).toBe("2.0.0");
  });
  it("the shared base wins over the machine memo: another designer starts from the same version", async () => {
    const { doc } = await exported();
    // another machine: no local memo, the same base in the file
    const other = buttonDocument();
    variantSet(other).setSharedPluginData(
      NS,
      "export",
      variantSet(doc).getSharedPluginData(NS, "export"),
    );
    const { msg } = await generatedPlugin(other);
    expect(msg.version.current).toBe("1.0.0");
    expect(msg.version.none).toBe(true);
    expect(plain(msg.changes.sentences)).toStrictEqual([]);
  });
  it("unreadable base: the component starts again from version 1.0.0", async () => {
    const doc = buttonDocument();
    variantSet(doc).setSharedPluginData(NS, "export", "{pas du json");
    const { p } = await generatedPlugin(doc);
    const msg = p.messages.find((m: MockData) => m.type === "sheet");
    expect(msg.version.first).toBe(true);
    expect(
      p.messages.filter((m: MockData) => m.type === "selection").pop()
        .latestVersion,
      "no version shown for an unreadable base",
    ).toBe(null);
  });
  it("base write refused (size): the error shows, neither the history nor the previous version are written", async () => {
    const doc = buttonDocument();
    doc.nodes[1].shareLimit = 1000;
    const { p } = await generatedPlugin(doc);
    await p.send({ type: "record-export", id: "S:100" });
    const m = p.lastMessage();
    expect(m.type).toBe("error");
    expect(m.message).toMatch(
      /^La version 1\.0\.0 n'a pas pu être enregistrée dans le fichier Figma \(\d+ Ko\) : Data too large/,
    );
    expect(variantSet(doc).getSharedPluginData(NS, "export")).toBe("");
    expect(
      variantSet(doc).getSharedPluginData(NS, "changelog"),
      "history not written",
    ).toBe("");
    expect(
      variantSet(doc).getSharedPluginData(NS, "previous-version"),
      "previous version not written",
    ).toBe("");
  });
  const longDescription = (n: number, unit = "Un bouton très long. ") =>
    unit.repeat(Math.ceil(n / unit.length)).slice(0, n);
  it("a base over 100 kB is split into several entries, read back identically, and the version does not go up", async () => {
    const doc = buttonDocument();
    doc.nodes[1].shareLimit = 100000;
    variantSet(doc).componentPropertyDefinitions["label#1:1"].defaultValue =
      longDescription(230000);
    const { p } = await generatedPlugin(doc);
    await p.send({ type: "record-export", id: "S:100" });
    expect(p.lastMessage().type).not.toBe("error");
    const stored = variantSet(doc).getSharedPluginData(NS, "export");
    expect(stored.length).toBeLessThan(100000);
    expect(
      Number(variantSet(doc).getSharedPluginData(NS, "export.chunks")),
    ).toBeGreaterThan(2);
    const back = JSON.parse(
      [
        stored,
        ...[1, 2, 3, 4].map((i) =>
          variantSet(doc).getSharedPluginData(NS, "export." + i),
        ),
      ].join(""),
    );
    expect(back.meta.version).toBe("1.0.0");
    await p.send({ type: "generate" });
    const v = p.lastMessage().version;
    expect(v.none).toBe(true);
    expect(v.current).toBe("1.0.0");
    expect(v.version).toBe("1.0.0");
    expect(plain(p.lastMessage().changes.sentences)).toStrictEqual([]);
  });
  it("a shorter write after a long one empties the extra chunks", async () => {
    const doc = buttonDocument();
    doc.nodes[1].shareLimit = 100000;
    variantSet(doc).componentPropertyDefinitions["label#1:1"].defaultValue =
      longDescription(230000);
    const { p } = await exported(doc);
    expect(
      Number(variantSet(doc).getSharedPluginData(NS, "export.chunks")),
    ).toBeGreaterThan(2);
    variantSet(doc).componentPropertyDefinitions["label#1:1"].defaultValue =
      "Label";
    await p.send({ type: "generate" });
    await p.send({ type: "record-export", id: "S:100" });
    expect(p.lastMessage().type).not.toBe("error");
    expect(variantSet(doc).getSharedPluginData(NS, "export.chunks")).toBe("");
    for (const i of [1, 2, 3, 4])
      expect(variantSet(doc).getSharedPluginData(NS, "export." + i)).toBe("");
    expect(
      JSON.parse(variantSet(doc).getSharedPluginData(NS, "export")).meta
        .tokensVersion,
    ).toBeDefined();
  });
  it("a text with accents and emoji cut at a chunk boundary is read back identically", async () => {
    const node = variantSet(buttonDocument());
    const { plugin } = await button();
    const { writeShared, readShared } = plugin.__test;
    // 4-byte emoji and 2-byte accents: each unit puts the boundary on another character
    for (const unit of ["é😀", "😀é", "a😀é", "😀😀é"]) {
      const text = unit.repeat(40000);
      node.shareLimit = 100000;
      writeShared(node, "k", text);
      expect(Number(node.getSharedPluginData(NS, "k.chunks"))).toBeGreaterThan(
        1,
      );
      expect(readShared(node, "k")).toBe(text);
    }
  });
  it("offline: tokensVersion null and tokens-unreachable issue, the JSON is produced", async () => {
    const doc = buttonDocument();
    doc.network = fakeNetwork({ outage: true });
    const { msg } = await generatedPlugin(doc);
    expect(JSON.parse(msg.json).meta.tokensVersion).toBe(null);
    expect(msg.version.tokensVersion).toBe(null);
    const i = msg.issues.find((x: MockData) => x.rule === "tokens-unreachable");
    expect(i.level).toBe("warning");
    // a failure is not a token that is not published yet
    expect(msg.version.tokensUnpublished).toBe(0);
    expect(i.message).toBe(
      "GitHub ne répond pas : la version des design tokens n'a pas pu être calculée.",
    );
    expect(i.location).toBe("Version des design tokens");
  });
  it("token absent from all versions: token-unpublished issue in À corriger, tokensVersion null", async () => {
    const doc = buttonDocument();
    doc.network = fakeNetwork({
      tags: ["2.0.0"],
      files: {
        "2.0.0": tokensFile(BUTTON_PATHS.filter((c) => c !== "radius.medium")),
      },
    });
    const { msg } = await generatedPlugin(doc);
    expect(JSON.parse(msg.json).meta.tokensVersion).toBe(null);
    const i = msg.issues.find((x: MockData) => x.rule === "token-unpublished");
    expect(i.message).toBe(
      "Token absent de toutes les versions publiées de Canopée : radius/medium.",
    );
    expect(i.location).toBe("Variable radius/medium");
    // information: it stays in the JSON, and the pill counts it
    expect(i.level).toBe("info");
    const inJson = JSON.parse(msg.json).issues.filter(
      (x: MockData) => x.rule === "token-unpublished",
    );
    expect(inJson.map((x: MockData) => x.level)).toStrictEqual(["info"]);
    expect(msg.version.tokensUnpublished).toBe(1);
    expect(
      plain(
        msg.issues.filter(
          (x: MockData) =>
            x.level === "warning" &&
            /^(tokens-|token-(value-)?unpublished)/.test(x.rule),
        ),
      ),
    ).toStrictEqual([]);
  });
  it("version issues do not change the level: only the sheet counts", async () => {
    const { p } = await exported();
    await p.send({ type: "generate" });
    expect(p.lastMessage().version.none).toBe(true);
  });
  it("the format is 0.9, and the plugin version starts with the format", async () => {
    const { p } = await openPlugin();
    expect(p.__test.FORMAT).toBe("0.9");
    expect(p.__test.VERSION.startsWith(p.__test.FORMAT + ".")).toBeTruthy();
  });
});

// ------------------------------------------------------------ the changelog
describe("The changelog: the content of an entry", () => {
  const tools = async () => (await button()).plugin.__test;
  const slots = (text: string) => ({
    structure: { slots: { label: { default: { text: text } } } },
  });

  it("classification: added, modified, removed", async () => {
    const { changelogEntry } = await tools();
    const before = {
      api: {
        props: {
          size: { enum: ["small", "medium"], default: "small" },
          disabled: { enum: ["true", "false"] },
          tone: { enum: ["a"] },
        },
      },
      structure: {
        slots: { icone: { default: { swap: "Icon" } } },
        trees: ["a"],
      },
      tokens: { "color/old": 1 },
    };
    const after = {
      api: {
        props: {
          size: { enum: ["small", "medium", "large"], default: "medium" },
          tone: { enum: ["a"] },
          loading: { enum: ["true", "false"] },
        },
      },
      structure: {
        slots: {
          icone: { default: { swap: "Autre" } },
          label: { default: { text: "x" } },
        },
        trees: ["b"],
      },
      tokens: { "color/new": 1 },
    };
    expect(plain(changelogEntry(before, after))).toStrictEqual({
      added: [
        "Propriété ajoutée : loading",
        "Propriété size, valeurs ajoutées : large",
        "Slot ajouté : label",
        "Variables ajoutées : color/new",
      ],
      modified: [
        "Propriété size, valeur par défaut : small → medium",
        "Slot icone, composant par défaut : Icon → Autre",
        "Structure des calques modifiée",
      ],
      removed: [
        "Propriété retirée : disabled",
        "Variables retirées : color/old",
      ],
    });
  });
  it("order of the properties and default text go under Modifié", async () => {
    const { changelogEntry } = await tools();
    const a = { api: { props: { size: {}, tone: {} } } };
    const b = { api: { props: { tone: {}, size: {} } } };
    expect(plain(changelogEntry(a, b))).toStrictEqual({
      added: [],
      modified: ["Ordre des propriétés modifié"],
      removed: [],
    });
    expect(
      plain(changelogEntry(slots("Label"), slots("Libellé"))).modified,
    ).toStrictEqual(["Slot label, texte par défaut : Label → Libellé"]);
  });
  it("variants added and removed, including the « N variantes » form", async () => {
    const { changelogEntry } = await tools();
    const v = (n: string) => ({ values: { size: n }, position: [0, 0] });
    expect(
      plain(
        changelogEntry(
          { variants: [v("a"), v("b")] },
          { variants: [v("b"), v("c")] },
        ),
      ),
    ).toStrictEqual({
      added: ["Variante ajoutée : size=c"],
      modified: [],
      removed: ["Variante retirée : size=a"],
    });
    const seven = [1, 2, 3, 4, 5, 6, 7].map((n) => v("s" + n));
    expect(
      plain(changelogEntry({ variants: [] }, { variants: seven })).added,
    ).toStrictEqual(["7 variantes ajoutées"]);
    expect(
      plain(changelogEntry({ variants: seven }, { variants: [] })).removed,
    ).toStrictEqual(["7 variantes retirées"]);
  });
  it("excluded: variants moved on the canvas and Défauts line", async () => {
    const { changelogEntry, compareSheets } = await tools();
    const a = {
      variants: [{ values: { size: "a" }, position: [0, 0] }],
      issues: [{ level: "error" }],
    };
    const b = {
      variants: [{ values: { size: "a" }, position: [10, 0] }],
      issues: [],
    };
    expect(plain(changelogEntry(a, b))).toStrictEqual({
      added: [],
      modified: [],
      removed: [],
    });
    expect(
      plain(compareSheets(a, b)),
      "the Changements tab keeps them",
    ).toStrictEqual(["1 variante déplacée sur le canevas", "Défauts : 1 → 0"]);
  });
  it("a style change fits on one line: title, label in lowercase, before → after", async () => {
    const { changelogEntry } = await tools();
    const variant = (size: string, theme: string) => ({
      values: { state: "focus", size: size, _theme: theme },
      position: [0, 0],
    });
    const pad = (h: string, v: string) => ({
      top: { token: v },
      right: { token: h },
      bottom: { token: v },
      left: { token: h },
    });
    const sheet = (pm: MockData, pl: MockData) => ({
      variants: [variant("medium", "prospect"), variant("large", "prospect")],
      styles: {
        default: {
          when: { state: "focus", size: "large", _theme: "prospect" },
          root: { padding: pad("spacing/24", "spacing/12") },
        },
        overrides: [
          { when: { size: "medium" }, styles: { root: { padding: pm } } },
          { when: { size: "large" }, styles: { root: { padding: pl } } },
        ],
      },
    });
    const r = changelogEntry(
      sheet(pad("spacing/24", "spacing/12"), pad("spacing/24", "spacing/12")),
      sheet(pad("spacing/16", "spacing/12"), pad("spacing/24", "spacing/12")),
    );
    expect(plain(r)).toStrictEqual({
      added: [],
      modified: ["size=medium : marges horizontales, spacing/24 → spacing/16"],
      removed: [],
    });
    const wholeEntry = changelogEntry(
      sheet(pad("spacing/24", "spacing/12"), pad("spacing/24", "spacing/12")),
      sheet(pad("spacing/16", "spacing/12"), pad("spacing/16", "spacing/12")),
    );
    expect(plain(wholeEntry).modified).toStrictEqual([
      "Toutes les variantes : marges horizontales, spacing/24 → spacing/16",
    ]);
  });
  it("no truncation at 20 lines in the changelog, whereas the Changements tab truncates", async () => {
    const { changelogEntry, compareSheets } = await tools();
    const fa: MockData = { structure: { slots: {} } };
    const fb: MockData = { structure: { slots: {} } };
    for (let k = 0; k < 25; k++) {
      fa.structure.slots["s" + k] = { default: { text: "a" } };
      fb.structure.slots["s" + k] = { default: { text: "b" } };
    }
    expect(changelogEntry(fa, fb).modified.length).toBe(25);
    expect(compareSheets(fa, fb).length).toBe(21);
  });
  it("Button 0.2 against 0.3: the entry takes the sentences of compareSheets, excluded ones left out", async () => {
    const { changelogEntry, compareSheets } = await tools();
    const wholeEntry = (c: MockData): string[] => [
      ...c.added,
      ...c.modified,
      ...c.removed,
    ];
    const sentences = compareSheets(real02(), real03()).filter(
      (x: string) => typeof x === "string" && !/déplacée|^Défauts/.test(x),
    );
    const lines = wholeEntry(plain(changelogEntry(real02(), real03())));
    for (const p of sentences) expect(lines.includes(p), p).toBeTruthy();
  });
});

describe("The changelog: the Markdown file", () => {
  const tools = async () => (await button()).plugin.__test;
  const e = (version: string, extra: MockData) =>
    Object.assign(
      { version, date: "2026-11-04", added: [], modified: [], removed: [] },
      extra,
    );

  it("title, entries from the most recent to the oldest, empty sections omitted, final line break", async () => {
    const { renderChangelog } = await tools();
    const md = renderChangelog("Button", [
      e("1.1.0", {
        added: ["Propriété ajoutée : loading"],
        modified: ["Structure des calques modifiée"],
      }),
      e("1.0.0", { added: ["Première version du composant"] }),
    ]);
    expect(md).toBe(
      [
        "# Changelog de Button",
        "",
        "## 1.1.0 - 04/11/26",
        "",
        "### Ajouté",
        "- Propriété ajoutée : loading",
        "",
        "### Modifié",
        "- Structure des calques modifiée",
        "",
        "## 1.0.0 - 04/11/26",
        "",
        "### Ajouté",
        "- Première version du composant",
        "",
      ].join("\n"),
    );
  });
  it("a Retiré section alone, and several lines per section", async () => {
    const { renderChangelog } = await tools();
    const md = renderChangelog("Tag", [e("2.0.0", { removed: ["a", "b"] })]);
    expect(md).toBe(
      "# Changelog de Tag\n\n## 2.0.0 - 04/11/26\n\n### Retiré\n- a\n- b\n",
    );
  });
  it("a date already stored shows as DD/MM/YY, and a date outside the format stays as is", async () => {
    const { renderChangelog } = await tools();
    expect(
      renderChangelog("Tag", [e("1.0.0", { date: "2026-03-09" })]),
    ).toMatch(/^## 1\.0\.0 - 09\/03\/26$/m);
    expect(renderChangelog("Tag", [e("1.0.0", { date: "inconnue" })])).toMatch(
      /^## 1\.0\.0 - inconnue$/m,
    );
  });
  it("the title writes « d' » before a vowel and « de » otherwise", async () => {
    const { renderChangelog } = await tools();
    expect(renderChangelog("IconButton", [])).toBe(
      "# Changelog d'IconButton\n",
    );
    expect(renderChangelog("Accordion", [])).toBe("# Changelog d'Accordion\n");
    expect(renderChangelog("Tag", [])).toBe("# Changelog de Tag\n");
  });
  it("an empty history gives only the title", async () => {
    const { renderChangelog } = await tools();
    expect(renderChangelog("Button", [])).toBe("# Changelog de Button\n");
  });
});

describe("The changelog: the history in the plugin", () => {
  const NS = "canopee_sheets";
  const variantSet = (doc: MockData) => doc.nodes[1];
  const read = (doc: MockData, key: string) =>
    variantSet(doc).getSharedPluginData(NS, key);
  const history = (doc: MockData) => JSON.parse(read(doc, "changelog") || "[]");
  const exported = async (doc = buttonDocument(), choices?: MockData) => {
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    if (choices)
      await p.send({ type: "choose-version", id: "S:100", ...choices });
    const msg = p.lastMessage();
    await p.send({ type: "record-export", id: "S:100" });
    return { doc, p, msg };
  };
  // another plugin on the same document: a new designer who opens the file
  const reopen = async (doc: MockData, choices?: MockData) =>
    exported(doc, choices);
  const addValue = (doc: MockData, v: string) =>
    variantSet(doc).componentPropertyDefinitions.hierarchy.variantOptions.push(
      v,
    );
  const today = /^\d{4}-\d{2}-\d{2}$/;
  const FIRST = "Première version du composant";

  it("first version: entry 1.0.0, « Première version du composant », no previous version", async () => {
    const { doc, msg } = await exported();
    const h = history(doc);
    expect(h.length).toBe(1);
    expect(h[0].version).toBe("1.0.0");
    expect(h[0].date).toMatch(today);
    expect([h[0].added, h[0].modified, h[0].removed]).toStrictEqual([
      [FIRST],
      [],
      [],
    ]);
    expect(read(doc, "previous-version")).toBe("");
    expect(msg.changelog).toMatch(
      /^# Changelog de Button\n\n## 1\.0\.0 - \d{2}\/\d{2}\/\d{2}\n\n### Ajouté\n- Première version du composant\n$/,
    );
  });
  it("the generation alone writes nothing: only the export stores", async () => {
    const { doc, p } = await openPlugin();
    await p.send({ type: "generate" });
    expect(p.lastMessage().type).toBe("sheet");
    expect(typeof p.lastMessage().changelog).toBe("string");
    expect(read(doc, "changelog")).toBe("");
    expect(read(doc, "export")).toBe("");
  });
  it("new version: the entry compares the base with the new sheet, at the top, and the base becomes the previous version", async () => {
    const { doc } = await exported();
    const base = read(doc, "export");
    addValue(doc, "tertiary");
    const { msg } = await reopen(doc);
    const h = history(doc);
    expect(h.map((x: MockData) => x.version)).toStrictEqual(["1.1.0", "1.0.0"]);
    expect(h[0].added).toStrictEqual([
      "Propriété hierarchy, valeurs ajoutées : tertiary",
    ]);
    expect(read(doc, "previous-version")).toBe(base);
    expect(msg.changelog).toMatch(
      /^# Changelog de Button\n\n## 1\.1\.0 - [\d\/]+\n\n### Ajouté\n- Propriété hierarchy, valeurs ajoutées : tertiary\n\n## 1\.0\.0 - [\d\/]+\n/,
    );
  });
  it("kept version: the entry is recomputed from the previous version, without piling up", async () => {
    const { doc } = await exported();
    addValue(doc, "tertiary");
    await reopen(doc);
    // 1.1.0 is exported; a second change, and the designer keeps 1.1.0
    variantSet(doc).componentPropertyDefinitions["label#1:1"].defaultValue =
      "Libellé";
    await reopen(doc, { keep: true });
    let h = history(doc);
    expect(h.map((x: MockData) => x.version)).toStrictEqual(["1.1.0", "1.0.0"]);
    expect(h[0].added).toStrictEqual([
      "Propriété hierarchy, valeurs ajoutées : tertiary",
    ]);
    expect(h[0].modified).toStrictEqual([
      "Slot label, texte par défaut : Label → Libellé",
    ]);
    // the same export repeated duplicates nothing
    await reopen(doc, { keep: true });
    await reopen(doc, { keep: true });
    h = history(doc);
    expect(h.length).toBe(2);
    expect(h[0].added).toStrictEqual([
      "Propriété hierarchy, valeurs ajoutées : tertiary",
    ]);
    expect(h[0].modified).toStrictEqual([
      "Slot label, texte par défaut : Label → Libellé",
    ]);
    expect(
      JSON.parse(read(doc, "previous-version")).meta.version,
      "the previous version does not move",
    ).toBe("1.0.0");
    // a cancelled change disappears from the kept entry
    variantSet(doc).componentPropertyDefinitions["label#1:1"].defaultValue =
      "Label";
    await reopen(doc, { keep: true });
    expect(history(doc)[0].modified).toStrictEqual([]);
  });
  it("kept version without a previous version: the new lines are added, without duplicates", async () => {
    const { doc } = await exported();
    addValue(doc, "tertiary");
    await reopen(doc);
    // a component exported before this evolution has no previous version
    variantSet(doc).setSharedPluginData(NS, "previous-version", "");
    variantSet(doc).componentPropertyDefinitions["label#1:1"].defaultValue =
      "Libellé";
    await reopen(doc, { keep: true });
    const h = history(doc);
    expect(h.map((x: MockData) => x.version)).toStrictEqual(["1.1.0", "1.0.0"]);
    expect(h[0].added).toStrictEqual([
      "Propriété hierarchy, valeurs ajoutées : tertiary",
    ]);
    expect(h[0].modified).toStrictEqual([
      "Slot label, texte par défaut : Label → Libellé",
    ]);
    await reopen(doc, { keep: true });
    expect(history(doc)[0].modified).toStrictEqual([
      "Slot label, texte par défaut : Label → Libellé",
    ]);
    expect(read(doc, "previous-version"), "still no previous version").toBe("");
  });
  it("first version kept: the entry stays « Première version du composant », with the date of its first export", async () => {
    const { doc } = await exported();
    const h = history(doc);
    h[0].date = "2020-01-01";
    variantSet(doc).setSharedPluginData(NS, "changelog", JSON.stringify(h));
    addValue(doc, "tertiary");
    await reopen(doc, { keep: true });
    const after = history(doc);
    expect(after.length).toBe(1);
    expect(after[0].added).toStrictEqual([FIRST]);
    expect(after[0].modified).toStrictEqual([]);
    expect(after[0].date).toBe("2020-01-01");
  });
  it("kept version: the rewritten entry keeps the date of its first export", async () => {
    const { doc } = await exported();
    addValue(doc, "tertiary");
    await reopen(doc);
    const h = history(doc);
    h[0].date = "2020-01-01";
    variantSet(doc).setSharedPluginData(NS, "changelog", JSON.stringify(h));
    variantSet(doc).componentPropertyDefinitions["label#1:1"].defaultValue =
      "Libellé";
    await reopen(doc, { keep: true });
    const after = history(doc);
    expect(after[0].version).toBe("1.1.0");
    expect(after[0].modified).toStrictEqual([
      "Slot label, texte par défaut : Label → Libellé",
    ]);
    expect(after[0].date).toBe("2020-01-01");
  });
  it("Markdown sheet modified: a single line under Modifié", async () => {
    const { doc } = await exported();
    await reopen(doc, { overhaul: false, sheetMd: true });
    const h = history(doc);
    expect(h.map((x: MockData) => x.version)).toStrictEqual(["1.0.1", "1.0.0"]);
    expect([h[0].added, h[0].modified, h[0].removed]).toStrictEqual([
      [],
      ["Fiche Markdown modifiée"],
      [],
    ]);
  });
  it("complete overhaul: the line at the top of Modifié, then the detail", async () => {
    const { doc } = await exported();
    variantSet(doc).componentPropertyDefinitions["label#1:1"].defaultValue =
      "Libellé";
    await reopen(doc, { overhaul: true, sheetMd: false });
    const h = history(doc);
    expect(h[0].version).toBe("2.0.0");
    expect(h[0].modified).toStrictEqual([
      "Refonte complète du composant",
      "Slot label, texte par défaut : Label → Libellé",
    ]);
  });
  it("overhaul without any other change: the overhaul line alone", async () => {
    const { doc } = await exported();
    await reopen(doc, { overhaul: true, sheetMd: false });
    expect(history(doc)[0].modified).toStrictEqual([
      "Refonte complète du composant",
    ]);
  });
  it("a version kept after an overhaul keeps the overhaul line", async () => {
    const { doc } = await exported();
    await reopen(doc, { overhaul: true, sheetMd: false });
    variantSet(doc).componentPropertyDefinitions["label#1:1"].defaultValue =
      "Libellé";
    await reopen(doc, { keep: true });
    expect(history(doc)[0].modified).toStrictEqual([
      "Refonte complète du composant",
      "Slot label, texte par défaut : Label → Libellé",
    ]);
  });
  it("no change: the history stays identical", async () => {
    const { doc } = await exported();
    const before = read(doc, "changelog");
    const previous = read(doc, "previous-version");
    const { msg } = await reopen(doc);
    expect(read(doc, "changelog")).toBe(before);
    expect(read(doc, "previous-version")).toBe(previous);
    expect(msg.changelog).toMatch(/^# Changelog de Button\n\n## 1\.0\.0 - /);
  });
  it("component already exported but without a history: it starts with the entry of this export", async () => {
    const { doc } = await exported();
    variantSet(doc).setSharedPluginData(NS, "changelog", "");
    addValue(doc, "tertiary");
    await reopen(doc);
    const h = history(doc);
    expect(h.map((x: MockData) => x.version)).toStrictEqual(["1.1.0"]);
    expect(h[0].added).toStrictEqual([
      "Propriété hierarchy, valeurs ajoutées : tertiary",
    ]);
  });
  it("component exported before the changelog, still at 1.0.0: the history starts at the first version", async () => {
    const { doc } = await exported();
    variantSet(doc).setSharedPluginData(NS, "changelog", "");
    const { msg } = await reopen(doc);
    const h = history(doc);
    expect(h.map((x: MockData) => x.version)).toStrictEqual(["1.0.0"]);
    expect([h[0].added, h[0].modified, h[0].removed]).toStrictEqual([
      [FIRST],
      [],
      [],
    ]);
    expect(msg.changelog).toMatch(
      /^# Changelog de Button\n\n## 1\.0\.0 - [\d\/]+\n\n### Ajouté\n- Première version du composant\n$/,
    );
    // same thing when the designer keeps 1.0.0 after a change
    variantSet(doc).setSharedPluginData(NS, "changelog", "");
    addValue(doc, "tertiary");
    await reopen(doc, { keep: true });
    expect(
      history(doc).map((x: MockData) => [x.version, x.added]),
    ).toStrictEqual([["1.0.0", [FIRST]]]);
  });
  it("an unreadable history is not overwritten by an export, and the message shows", async () => {
    const { doc } = await exported();
    variantSet(doc).setSharedPluginData(NS, "changelog", "{pas du json");
    addValue(doc, "tertiary");
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    expect(p.lastMessage().type).toBe("error");
    expect(p.lastMessage().message).toBe(
      "Le changelog enregistré est illisible dans le fichier Figma. Le plugin ne le remplacera pas.",
    );
    await p.send({ type: "record-export", id: "S:100" });
    expect(read(doc, "changelog")).toBe("{pas du json");
    expect(
      JSON.parse(read(doc, "export")).meta.version,
      "the base is stored anyway",
    ).toBe("1.1.0");
  });
  it("a changelog that is not an array is unreadable too", async () => {
    const { doc } = await exported();
    variantSet(doc).setSharedPluginData(NS, "changelog", '{"version":"1.0.0"}');
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    expect(p.lastMessage().message).toMatch(
      /^Le changelog enregistré est illisible/,
    );
    await p.send({ type: "record-export", id: "S:100" });
    expect(read(doc, "changelog")).toBe('{"version":"1.0.0"}');
  });
  it("an unreadable base with a stored history: the history stays intact and the message shows", async () => {
    const { doc } = await exported();
    addValue(doc, "tertiary");
    await reopen(doc);
    const before = read(doc, "changelog");
    expect(history(doc).length).toBe(2);
    variantSet(doc).setSharedPluginData(NS, "export", "{pas du json");
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    expect(p.lastMessage().message).toBe(
      "La dernière version enregistrée est illisible dans le fichier Figma. Le plugin repart de la version 1.0.0, sans toucher au changelog enregistré.",
    );
    await p.send({ type: "record-export", id: "S:100" });
    expect(read(doc, "changelog"), "historique intact").toBe(before);
    expect(
      JSON.parse(read(doc, "export")).meta.version,
      "the base is rewritten",
    ).toBe("1.0.0");
  });
  it("Copy then Download: the same history, without duplicates", async () => {
    const { doc } = await exported();
    addValue(doc, "tertiary");
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    await p.send({ type: "record-export", id: "S:100" });
    await p.send({ type: "record-export", id: "S:100" });
    expect(history(doc).map((x: MockData) => x.version)).toStrictEqual([
      "1.1.0",
      "1.0.0",
    ]);
  });
  it("the version choice message carries the changelog of the chosen version", async () => {
    const { doc } = await exported();
    addValue(doc, "tertiary");
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    expect(p.lastMessage().changelog).toMatch(/## 1\.1\.0 - /);
    await p.send({ type: "choose-version", id: "S:100", keep: true });
    const m = p.lastMessage();
    expect(m.type).toBe("version");
    expect(m.changelog).not.toMatch(/## 1\.1\.0 - /);
    expect(m.changelog).toMatch(/^# Changelog de Button\n\n## 1\.0\.0 - /);
  });
  it("history write refused: the error shows, the base is still stored", async () => {
    const doc = buttonDocument();
    const node = variantSet(doc);
    const write = node.setSharedPluginData;
    node.setSharedPluginData = (space: string, key: string, value: string) => {
      if (key === "changelog") throw new Error("Data too large");
      write(space, key, value);
    };
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    await p.send({ type: "record-export", id: "S:100" });
    const m = p.lastMessage();
    expect(m.type).toBe("error");
    expect(m.message).toMatch(
      /^L'historique du changelog n'a pas pu être enregistré dans le fichier Figma \(\d+ Ko\) : Data too large\./,
    );
    expect(JSON.parse(read(doc, "export")).meta.version).toBe("1.0.0");
  });
  it("previous version write refused: the error shows", async () => {
    const { doc } = await exported();
    addValue(doc, "tertiary");
    const node = variantSet(doc);
    const write = node.setSharedPluginData;
    node.setSharedPluginData = (space: string, key: string, value: string) => {
      if (key === "previous-version") throw new Error("Data too large");
      write(space, key, value);
    };
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    await p.send({ type: "record-export", id: "S:100" });
    expect(p.lastMessage().message).toMatch(
      /^Le JSON de la version précédente n'a pas pu être enregistré dans le fichier Figma/,
    );
  });

  const CONCURRENT_MESSAGE =
    "Un autre export de ce composant a eu lieu depuis cette génération. Rien n'a été enregistré : générer de nouveau le JSON, puis l'exporter.";
  it("concurrent exports: A generates, B exports a version, A exports: B stays intact and A sees the error", async () => {
    const { doc } = await exported();
    const a = (await openPlugin(doc)).p;
    await a.send({ type: "generate" });
    // B adds a value and exports 1.1.0 while A holds its generation
    addValue(doc, "tertiary");
    await reopen(doc);
    const baseB = read(doc, "export");
    const historyB = read(doc, "changelog");
    const previousB = read(doc, "previous-version");
    expect(JSON.parse(baseB).meta.version).toBe("1.1.0");
    await a.send({ type: "record-export", id: "S:100" });
    expect(a.lastMessage().type).toBe("error");
    expect(a.lastMessage().message).toBe(CONCURRENT_MESSAGE);
    expect(read(doc, "export"), "the base of B is intact").toBe(baseB);
    expect(read(doc, "changelog"), "the history of B is intact").toBe(historyB);
    expect(
      read(doc, "previous-version"),
      "the previous version of B is intact",
    ).toBe(previousB);
  });
  it("copy then download the same generation: accepted, without an error", async () => {
    const { doc } = await exported();
    addValue(doc, "tertiary");
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    await p.send({ type: "record-export", id: "S:100" });
    await p.send({ type: "record-export", id: "S:100" });
    expect(p.messages.filter((m: MockData) => m.type === "error").length).toBe(
      0,
    );
    expect(JSON.parse(read(doc, "export")).meta.version).toBe("1.1.0");
  });
  it("answer « Non, garder » after a first export of the same generation: accepted, without an error", async () => {
    const { doc } = await exported();
    addValue(doc, "tertiary");
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    await p.send({ type: "record-export", id: "S:100" });
    expect(JSON.parse(read(doc, "export")).meta.version).toBe("1.1.0");
    await p.send({ type: "choose-version", id: "S:100", keep: true });
    await p.send({ type: "record-export", id: "S:100" });
    expect(p.messages.filter((m: MockData) => m.type === "error").length).toBe(
      0,
    );
    expect(
      JSON.parse(read(doc, "export")).meta.version,
      "the kept version replaces the one of the first export",
    ).toBe("1.0.0");
  });
  it("an export refused because another took place does not block the next generation", async () => {
    const { doc } = await exported();
    const a = (await openPlugin(doc)).p;
    await a.send({ type: "generate" });
    addValue(doc, "tertiary");
    await reopen(doc);
    await a.send({ type: "record-export", id: "S:100" });
    await a.send({ type: "generate" });
    await a.send({ type: "record-export", id: "S:100" });
    expect(
      a.messages.filter((m: MockData) => m.type === "error").length,
      "only the first attempt is refused",
    ).toBe(1);
  });
});

// A sub-component without a sheet of its own (its documentation link is the one of the parent)
// is part of the parent: its changes raise the version of the parent and join its changelog.
describe("The sub-components attached to a component", () => {
  const NS = "canopee_sheets";
  const variantSet = (doc: MockData) => doc.nodes[1];
  const subOf = (doc: MockData) => doc.nodes[2];
  // Button, with an instance of _Tab in each variant; link: the documentation link of _Tab
  const documentWithSub = (link = "https://exemple.test/button"): MockData => {
    const doc = buttonDocument();
    const tab = connect(
      layer(
        "COMPONENT_SET",
        "_Tab",
        {
          id: "T:0",
          key: "KEY-TAB",
          documentationLinks: [{ uri: link }],
          componentPropertyDefinitions: {
            tone: {
              type: "VARIANT",
              defaultValue: "a",
              variantOptions: ["a"],
            },
          },
        },
        [
          layer("COMPONENT", "tone=a", { id: "T:1", key: "KEY-TAB-1" }, [
            layer("TEXT", "tab-label", {
              characters: "Tab",
              autoRename: false,
            }),
          ]),
        ],
      ),
    );
    for (const variant of variantSet(doc).children)
      variant.children.push(
        connect(
          layer("INSTANCE", "tab", {
            id: "TI:" + variant.name,
            mainComponent: tab.children[0],
          }),
          variant,
        ),
      );
    doc.nodes.push(tab);
    return doc;
  };
  const changeSub = (doc: MockData) =>
    subOf(doc).componentPropertyDefinitions.tone.variantOptions.push("b");
  const generated = async (doc: MockData) => {
    const p = createFakePlugin(doc);
    await p.send({ type: "ui-ready" });
    await p.send({ type: "generate" });
    return p;
  };
  const sheetMessage = (p: MockData) =>
    p.messages.filter((m: MockData) => m.type === "sheet").pop();

  it("first export of the parent: version 1.0.0, and the copy of the sub-components is written", async () => {
    const doc = documentWithSub();
    const p = await generated(doc);
    expect(sheetMessage(p).version.version).toBe("1.0.0");
    expect(variantSet(doc).getSharedPluginData(NS, "subExports")).toBe("");
    await p.send({ type: "record-export", id: "S:100" });
    const copy = JSON.parse(
      variantSet(doc).getSharedPluginData(NS, "subExports"),
    );
    expect(Object.keys(copy)).toStrictEqual(["_Tab"]);
    expect(copy._Tab.meta.name).toBe("_Tab");
  });
  it("a change in an attached sub-component raises the version of the parent and joins its changelog", async () => {
    const doc = documentWithSub();
    const p = await generated(doc);
    await p.send({ type: "record-export", id: "S:100" });
    changeSub(doc);
    await p.send({ type: "generate" });
    const m = sheetMessage(p);
    expect(m.version.detected).toBe("minor");
    expect(m.version.version).toBe("1.1.0");
    expect(m.changelog).toMatch(/^- _Tab : .+$/m);
    expect(
      plain(m.changes.sentences).some((x: MockData) =>
        (typeof x === "string" ? x : x.title).startsWith("_Tab : "),
      ),
    ).toBe(true);
    await p.send({ type: "record-export", id: "S:100" });
    await p.send({ type: "generate" });
    const again = sheetMessage(p);
    expect(again.version.none).toBe(true);
    expect(again.version.current).toBe("1.1.0");
    expect(again.changelog).toMatch(/^- _Tab : .+$/m);
  });
  it("a sub-component whose documentation link points elsewhere is ignored", async () => {
    const doc = documentWithSub("https://exemple.test/tab");
    const p = await generated(doc);
    await p.send({ type: "record-export", id: "S:100" });
    expect(variantSet(doc).getSharedPluginData(NS, "subExports")).toBe("");
    changeSub(doc);
    await p.send({ type: "generate" });
    const m = sheetMessage(p);
    expect(m.version.none).toBe(true);
    expect(m.version.version).toBe("1.0.0");
  });
  it("an export of the sub-component alone does not erase the difference for the parent", async () => {
    const doc = documentWithSub();
    const p = await generated(doc);
    await p.send({ type: "record-export", id: "S:100" });
    changeSub(doc);
    // the designer exports _Tab alone
    doc.selection.length = 0;
    doc.selection.push(subOf(doc));
    await p.send({ type: "generate" });
    expect(sheetMessage(p).id).toBe("T:0");
    await p.send({ type: "record-export", id: "T:0" });
    expect(subOf(doc).getSharedPluginData(NS, "export")).not.toBe("");
    expect(subOf(doc).getSharedPluginData(NS, "subExports")).toBe("");
    // then the parent
    doc.selection.length = 0;
    doc.selection.push(variantSet(doc));
    await p.send({ type: "generate" });
    const m = sheetMessage(p);
    expect(m.id).toBe("S:100");
    expect(m.version.version).toBe("1.1.0");
    expect(m.changelog).toMatch(/^- _Tab : .+$/m);
  });
  it("a sub-component of an attached sub-component counts too", async () => {
    const doc = documentWithSub();
    // _Mark, attached to the same sheet, is used by _Tab only
    const mark = connect(
      layer(
        "COMPONENT_SET",
        "_Mark",
        {
          id: "M:0",
          key: "KEY-MARK",
          documentationLinks: [{ uri: "https://exemple.test/button" }],
          componentPropertyDefinitions: {
            tone: {
              type: "VARIANT",
              defaultValue: "a",
              variantOptions: ["a"],
            },
          },
        },
        [layer("COMPONENT", "tone=a", { id: "M:1", key: "KEY-MARK-1" }, [])],
      ),
    );
    const tabVariant = subOf(doc).children[0];
    tabVariant.children.push(
      connect(
        layer("INSTANCE", "mark", {
          id: "MI:1",
          mainComponent: mark.children[0],
        }),
        tabVariant,
      ),
    );
    doc.nodes.push(mark);
    const p = await generated(doc);
    await p.send({ type: "record-export", id: "S:100" });
    expect(
      Object.keys(
        JSON.parse(variantSet(doc).getSharedPluginData(NS, "subExports")),
      ),
    ).toStrictEqual(["_Mark", "_Tab"]);
    mark.componentPropertyDefinitions.tone.variantOptions.push("b");
    await p.send({ type: "generate" });
    const m = sheetMessage(p);
    expect(m.version.version).toBe("1.1.0");
    expect(m.changelog).toMatch(/^- _Mark : .+$/m);
  });
  it("an unreadable copy counts as absent", async () => {
    const doc = documentWithSub();
    const p = await generated(doc);
    await p.send({ type: "record-export", id: "S:100" });
    variantSet(doc).setSharedPluginData(NS, "subExports", "{pas du json");
    changeSub(doc);
    await p.send({ type: "generate" });
    expect(sheetMessage(p).version.none).toBe(true);
  });
  it("copy write refused (size): the error shows, the base of the parent is written", async () => {
    const doc = documentWithSub();
    const p = await generated(doc);
    // only the write of the copy is refused, as Figma does beyond 100 KB
    const write = variantSet(doc).setSharedPluginData;
    variantSet(doc).setSharedPluginData = (
      space: string,
      key: string,
      value: string,
    ) => {
      if (key === "subExports") throw new Error("Data too large");
      write(space, key, value);
    };
    await p.send({ type: "record-export", id: "S:100" });
    const errors = p.messages.filter((m: MockData) => m.type === "error");
    expect(errors.pop().message).toMatch(
      /^La copie des sous-composants n'a pas pu être enregistrée dans le fichier Figma \(\d+ Ko\)/,
    );
    expect(variantSet(doc).getSharedPluginData(NS, "export")).not.toBe("");
    expect(variantSet(doc).getSharedPluginData(NS, "subExports")).toBe("");
  });
});

// ------------------------------------------------------------ the data of the version 0.4.43
// Button, IconButton and the Loader were exported by the version 0.4.43, which named the
// namespace, one key and the fields of the changelog in French, as well as its rules and its tool.
// The plugin reads these data again and writes only the new keys.
describe("The data stored by the version 0.4.43", () => {
  const NS = "canopee_sheets";
  const LEGACY_NS = "canopee_fiches";
  const LEGACY_RULES: Record<string, string> = {
    "raw-value": "valeur-brute",
    "text-style": "style-de-texte",
    "token-duplicate": "token-doublon",
    "preferred-value": "valeur-preferee",
    "prop-name": "prop-nom",
    "prop-outside-nomenclature": "prop-hors-nomenclature",
    "text-not-linked": "texte-non-relie",
  };
  const variantSet = (doc: MockData) => doc.nodes[1];
  const addValue = (doc: MockData, v: string) =>
    variantSet(doc).componentPropertyDefinitions.hierarchy.variantOptions.push(
      v,
    );
  const read = (doc: MockData, space: string, key: string) =>
    variantSet(doc).getSharedPluginData(space, key);
  // the JSON that the plugin generates today for a component that Figma did not change
  const todayJson = async (): Promise<string> => {
    const { p } = await openPlugin(buttonDocument());
    await p.send({ type: "generate" });
    return p.lastMessage().json;
  };
  // the same sheet, as the version 0.4.43 stored it
  const legacySheet = (json: string, version: string): string => {
    const sheet = JSON.parse(json);
    sheet.meta.version = version;
    sheet._tool = "canopee-fiches-composants 0.4.43";
    for (const issue of sheet.issues)
      issue.rule = LEGACY_RULES[issue.rule] ?? issue.rule;
    return JSON.stringify(sheet);
  };
  const LEGACY_HISTORY = [
    {
      version: "1.2.0",
      date: "2026-10-20",
      ajoute: ["Propriété ajoutée : loading"],
      modifie: ["Ordre des variantes modifié"],
      retire: [],
    },
    {
      version: "1.0.0",
      date: "2026-10-01",
      ajoute: ["Première version du composant"],
      modifie: [],
      retire: ["Variante retirée : size=a"],
    },
  ];
  const storeLegacy = (
    doc: MockData,
    sheet: string,
    changelog?: MockData[],
  ) => {
    const node = variantSet(doc);
    node.setSharedPluginData(LEGACY_NS, "export", sheet);
    if (changelog)
      node.setSharedPluginData(
        LEGACY_NS,
        "changelog",
        JSON.stringify(changelog),
      );
  };

  it("a component with only the old keys keeps its version, its level of change and all its changelog", async () => {
    const stored = legacySheet(await todayJson(), "1.2.0");
    expect(stored, "the stored sheet has the old rule names").toContain(
      '"valeur-brute"',
    );
    const doc = buttonDocument();
    addValue(doc, "tertiary");
    storeLegacy(doc, stored, LEGACY_HISTORY);
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    const m = p.lastMessage();
    expect(m.type).toBe("sheet");
    expect(plain(m.version)).toMatchObject({
      first: false,
      none: false,
      current: "1.2.0",
      detected: "minor",
      next: "1.3.0",
    });
    expect(m.changes.sentences.length).toBeGreaterThan(0);
    expect(m.changelog).toContain("## 1.3.0");
    expect(m.changelog).toContain("## 1.2.0 - 20/10/26");
    expect(m.changelog).toContain("## 1.0.0 - 01/10/26");
    expect(m.changelog).toContain("- Variante retirée : size=a");
    await p.send({ type: "record-export", id: "S:100" });
    const history = JSON.parse(read(doc, NS, "changelog"));
    expect(history.map((e: MockData) => e.version)).toStrictEqual([
      "1.3.0",
      "1.2.0",
      "1.0.0",
    ]);
    expect(history.slice(1)).toStrictEqual([
      {
        version: "1.2.0",
        date: "2026-10-20",
        added: ["Propriété ajoutée : loading"],
        modified: ["Ordre des variantes modifié"],
        removed: [],
      },
      {
        version: "1.0.0",
        date: "2026-10-01",
        added: ["Première version du composant"],
        modified: [],
        removed: ["Variante retirée : size=a"],
      },
    ]);
    expect(JSON.parse(read(doc, NS, "export")).meta.version).toBe("1.3.0");
  });
  it("a component already stored by 0.4.43, on a Figma that did not change, keeps its version despite its old rule names and tool", async () => {
    const stored = legacySheet(await todayJson(), "1.2.0");
    expect(stored).toContain('"_tool":"canopee-fiches-composants 0.4.43"');
    expect(stored).toContain('"valeur-brute"');
    const doc = buttonDocument();
    storeLegacy(doc, stored, LEGACY_HISTORY);
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    const m = p.lastMessage();
    expect(plain(m.version)).toMatchObject({
      first: false,
      none: true,
      current: "1.2.0",
      version: "1.2.0",
      detected: null,
      kept: false,
    });
    expect(JSON.parse(m.json).meta.version).toBe("1.2.0");
    expect(plain(m.changes.sentences)).toStrictEqual([]);
    const sheet = JSON.parse(m.json);
    expect(sheet._tool).toMatch(/^canopee-export-components /);
    expect(sheet.issues.map((i: MockData) => i.rule)).toContain("raw-value");
  });
  it("after a write, only the new keys are written, and the old ones stay as they were", async () => {
    const stored = legacySheet(await todayJson(), "1.2.0");
    const doc = buttonDocument();
    addValue(doc, "tertiary");
    storeLegacy(doc, stored, LEGACY_HISTORY);
    const oldChangelog = read(doc, LEGACY_NS, "changelog");
    const writes: string[] = [];
    const node = variantSet(doc);
    const write = node.setSharedPluginData;
    node.setSharedPluginData = (space: string, key: string, value: string) => {
      writes.push(space + "|" + key);
      write(space, key, value);
    };
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    await p.send({ type: "record-export", id: "S:100" });
    expect(writes.slice().sort()).toStrictEqual([
      NS + "|changelog",
      NS + "|export",
      NS + "|previous-version",
    ]);
    expect(read(doc, NS, "previous-version")).toBe(stored);
    expect(read(doc, LEGACY_NS, "export")).toBe(stored);
    expect(read(doc, LEGACY_NS, "changelog")).toBe(oldChangelog);
    expect(read(doc, LEGACY_NS, "version-precedente")).toBe("");
    // a first export, on a component that has no old data, writes the same keys only
    const fresh = buttonDocument();
    const freshWrites: string[] = [];
    const freshNode = variantSet(fresh);
    const freshWrite = freshNode.setSharedPluginData;
    freshNode.setSharedPluginData = (
      space: string,
      key: string,
      value: string,
    ) => {
      freshWrites.push(space + "|" + key);
      freshWrite(space, key, value);
    };
    const first = (await openPlugin(fresh)).p;
    await first.send({ type: "generate" });
    await first.send({ type: "record-export", id: "S:100" });
    for (const written of freshWrites)
      expect(written.startsWith(NS + "|"), written).toBe(true);
  });
});

// ------------------------------------------------------------ the texts
describe("The texts", () => {
  it("no em dash, en dash or middle dot in the plugin files", () => {
    const forbidden = new RegExp(
      "[" + String.fromCharCode(0x2013, 0x2014, 0xb7) + "]",
    );
    const extensions = new Set([
      ".js",
      ".mjs",
      ".ts",
      ".css",
      ".html",
      ".json",
      ".md",
    ]);
    const files: string[] = [];
    const browse = (folder: MockData) => {
      for (const e of fs.readdirSync(folder, { withFileTypes: true })) {
        const filePath = path.join(folder, e.name);
        if (e.isDirectory()) {
          if (e.name !== "node_modules" && e.name !== "dist") browse(filePath);
        } else if (extensions.has(path.extname(e.name)) || e.name === "LICENSE")
          files.push(filePath);
      }
    };
    browse(PLUGIN);
    expect(
      files.some((f) => f.endsWith("check-sheet.mjs")),
      "the scripts are not browsed",
    ).toBeTruthy();
    for (const f of files)
      expect(
        !forbidden.test(fs.readFileSync(f, "utf8")),
        "long dash or middle dot in " + path.relative(PLUGIN, f),
      ).toBeTruthy();
  });
});

// ------------------------------------------------------------ the values of the design tokens
describe("The values of the design tokens", () => {
  const tools = async () => (await button()).plugin.__test;
  const dim = (n: number): MockData => ({
    $type: "dimension",
    $value: { value: n, unit: "px" },
  });
  const ref = (path: string, type: string): MockData => ({
    $type: type,
    $value: "{" + path + "}",
  });
  // A published file in the real format: primitives, a Typography set that the modifier overrides
  // by context, and the text style label/1/semibold in Styles.
  const valuesFile = (o: {
    blue?: MockData;
    lineHeight?: number;
    mobileLineHeight?: number;
    group?: string;
    resolutionOrder?: boolean;
  }): MockData => {
    const lh = o.lineHeight ?? 24;
    const mobile = o.mobileLineHeight ?? 20;
    const field = (name: string, type: string, path: string) => ({
      [name]: ref(path, type),
    });
    return {
      name: "Canopée",
      version: "0",
      sets: {
        Primitive: {
          sources: [
            {
              color: {
                blue: {
                  "700": {
                    $type: "color",
                    $value: o.blue ?? {
                      colorSpace: "srgb",
                      components: [0, 0, 0.8235],
                      hex: "#0000d2",
                    },
                  },
                },
                brand: ref("color.blue.700", "color"),
              },
              font: {
                family: {
                  "sans-serif": {
                    $type: "fontFamily",
                    $value: "Source Sans Pro",
                  },
                },
                size: { "16": dim(16) },
                weight: { semibold: { $type: "fontWeight", $value: 600 } },
                "line-height": { "20": dim(20), "24": dim(24) },
              },
            },
          ],
        },
        Typography: {
          sources: [
            {
              label: {
                "1": {
                  semibold: {
                    ...field(
                      "font-family",
                      "fontFamily",
                      "font.family.sans-serif",
                    ),
                    ...field("font-size", "dimension", "font.size.16"),
                    ...field(
                      "font-weight",
                      "fontWeight",
                      "font.weight.semibold",
                    ),
                    ...field(
                      "line-height",
                      "dimension",
                      "font.line-height." + lh,
                    ),
                  },
                },
              },
            },
          ],
        },
        Styles: {
          sources: [
            {
              [o.group ?? "typography"]: {
                label: {
                  "1": {
                    semibold: {
                      $type: "typography",
                      $value: {
                        fontFamily: "{label.1.semibold.font-family}",
                        fontSize: "{label.1.semibold.font-size}",
                        fontWeight: "{label.1.semibold.font-weight}",
                        letterSpacing: { value: 0, unit: "px" },
                        lineHeight: "{label.1.semibold.line-height}",
                      },
                    },
                  },
                },
              },
            },
          ],
        },
      },
      modifiers: {
        Typography: {
          default: "prospect-desktop",
          contexts: {
            "prospect-desktop": [],
            "prospect-mobile": [
              {
                label: {
                  "1": {
                    semibold: field(
                      "line-height",
                      "dimension",
                      "font.line-height." + mobile,
                    ),
                  },
                },
              },
            ],
          },
        },
      },
      ...(o.resolutionOrder === false
        ? {}
        : {
            resolutionOrder: [
              { $ref: "#/sets/Primitive" },
              { $ref: "#/sets/Typography" },
              { $ref: "#/sets/Styles" },
              { $ref: "#/modifiers/Typography" },
            ],
          }),
    };
  };
  // the reader of the pure function: serves values from the files provided
  const valuesReader = async (files: MockData, tags: string[]) => {
    const { createPublishedValues } = await tools();
    return {
      versions: async () => tags,
      paths: async (tag: string) => {
        const { publishedPaths } = await tools();
        return publishedPaths(plain(files[tag]));
      },
      values: async (tag: string) => createPublishedValues(plain(files[tag])),
    };
  };
  const TEXT = { "label/1/semibold": {} };
  const figmaText = (mobile: number): MockData => ({
    "label/1/semibold": {
      "prospect-desktop": {
        fontSize: 16,
        lineHeight: 24,
        fontFamily: "Source Sans Pro",
        fontWeight: 600,
      },
      "prospect-mobile": {
        fontSize: 16,
        lineHeight: mobile,
        fontFamily: "Source Sans Pro",
        fontWeight: 600,
      },
    },
  });

  it("createPublishedValues: references followed, context overrides, default context", async () => {
    const { createPublishedValues } = await tools();
    const v = createPublishedValues(plain(valuesFile({})));
    expect(plain(v.contexts)).toStrictEqual([
      "prospect-desktop",
      "prospect-mobile",
    ]);
    const style = (c: string | null) =>
      plain(v.read("typography.label.1.semibold", c));
    expect(style(null).value.lineHeight).toStrictEqual({
      value: 24,
      unit: "px",
    });
    expect(style("prospect-desktop").value.lineHeight.value).toBe(24);
    expect(style("prospect-mobile").value.lineHeight.value).toBe(20);
    expect(style("prospect-mobile").value.fontWeight).toBe(600);
    expect(style("prospect-mobile").value.fontFamily).toBe("Source Sans Pro");
    // an alias of an alias ends on the color
    expect(plain(v.read("color.brand", null))).toStrictEqual({
      type: "color",
      value: { colorSpace: "srgb", components: [0, 0, 0.8235], hex: "#0000d2" },
    });
    expect(v.read("color.unknown", null)).toBeUndefined();
  });
  it("createPublishedValues: the old group typographie is read as typography, the order is optional", async () => {
    const { createPublishedValues } = await tools();
    const v = createPublishedValues(
      plain(valuesFile({ group: "typographie", resolutionOrder: false })),
    );
    expect(
      v.read("typography.label.1.semibold", "prospect-mobile"),
    ).toBeTruthy();
  });
  it("normalizeValue: colors in lowercase hex without opaque alpha, dimensions in px, weights in numbers", async () => {
    const { normalizeValue } = await tools();
    const n = (x: MockData, t?: string) => plain({ v: normalizeValue(x, t) }).v;
    expect(n("#0000D2")).toBe("#0000d2");
    expect(n("#0000d2ff")).toBe("#0000d2");
    expect(n({ hex: "#0000d2", alpha: 1 })).toBe("#0000d2");
    expect(n({ hex: "#0000d2", alpha: 0.5 })).toBe("#0000d280");
    expect(n({ components: [0, 0, 0.8235] })).toBe("#0000d2");
    expect(n("#fff")).toBe("#ffffff");
    expect(n({ value: 16, unit: "px" })).toBe(16);
    expect(n({ value: 1.5, unit: "rem" })).toBe(24);
    expect(n("16px")).toBe(16);
    expect(n("SemiBold", "fontWeight")).toBe(600);
    expect(n("semi-bold", "fontWeight")).toBe(600);
    expect(n("600", "fontWeight")).toBe(600);
    expect(n(["Source Sans Pro", "sans-serif"], "fontFamily")).toBe(
      "source sans pro",
    );
  });

  it("a version whose value differs is dropped: the line height of label/1/semibold in prospect-mobile", async () => {
    const { computeTokensVersion } = await tools();
    const l = await valuesReader(
      {
        "2.0.0": valuesFile({ mobileLineHeight: 20 }),
        "2.1.0": valuesFile({ mobileLineHeight: 24 }),
      },
      ["2.1.0", "2.0.0"],
    );
    const r = plain(
      await computeTokensVersion(
        {
          tokens: {},
          textStyles: TEXT,
          values: { tokens: {}, textStyles: figmaText(24) },
        },
        l,
      ),
    );
    expect(r).toStrictEqual({ version: "2.1.0", issues: [] });
  });
  it("a version where everything matches is kept, whatever the way the values are written", async () => {
    const { computeTokensVersion } = await tools();
    const l = await valuesReader({ "2.0.0": valuesFile({}) }, ["2.0.0"]);
    const r = plain(
      await computeTokensVersion(
        {
          tokens: { "color/blue/700": {}, "color/brand": {} },
          textStyles: TEXT,
          values: {
            // single mode: compared with the default context. An alias is already resolved by Figma.
            tokens: {
              "color/blue/700": { "": "#0000D2" },
              "color/brand": { "": "#0000d2" },
            },
            textStyles: figmaText(20),
          },
        },
        l,
      ),
    );
    expect(r).toStrictEqual({ version: "2.0.0", issues: [] });
  });
  it("a color that differs drops the version", async () => {
    const { computeTokensVersion } = await tools();
    const l = await valuesReader(
      {
        "2.0.0": valuesFile({ blue: { hex: "#0000c8" } }),
        "2.1.0": valuesFile({}),
      },
      ["2.0.0", "2.1.0"],
    );
    const r = plain(
      await computeTokensVersion(
        {
          tokens: { "color/blue/700": {} },
          textStyles: {},
          values: {
            tokens: { "color/blue/700": { "": "#0000d2" } },
            textStyles: {},
          },
        },
        l,
      ),
    );
    expect(r.version).toBe("2.1.0");
    // an alpha that is not 1 is a different color
    const r2 = plain(
      await computeTokensVersion(
        {
          tokens: { "color/blue/700": {} },
          textStyles: {},
          values: {
            tokens: { "color/blue/700": { "": "#0000d280" } },
            textStyles: {},
          },
        },
        l,
      ),
    );
    expect(r2.version).toBe(null);
  });
  it("no version holds the value: token-value-unpublished, one per token, and null", async () => {
    const { computeTokensVersion } = await tools();
    const l = await valuesReader(
      {
        "2.0.0": valuesFile({}),
        "2.1.0": valuesFile({ mobileLineHeight: 20 }),
      },
      ["2.0.0", "2.1.0"],
    );
    const r = plain(
      await computeTokensVersion(
        {
          tokens: { "color/blue/700": {} },
          textStyles: TEXT,
          values: {
            tokens: { "color/blue/700": { "": "#0000d2" } },
            textStyles: figmaText(22),
          },
        },
        l,
      ),
    );
    expect(r).toStrictEqual({
      version: null,
      issues: [
        {
          level: "info",
          rule: "token-value-unpublished",
          where: "textStyles.label/1/semibold",
          message:
            "Valeur absente de toutes les versions publiées de Canopée : label/1/semibold.",
        },
      ],
    });
  });
  it("a token absent stays token-unpublished, next to a value that differs", async () => {
    const { computeTokensVersion } = await tools();
    const l = await valuesReader({ "2.0.0": valuesFile({}) }, ["2.0.0"]);
    const r = plain(
      await computeTokensVersion(
        {
          tokens: { "color/red/500": {} },
          textStyles: TEXT,
          values: { tokens: {}, textStyles: figmaText(22) },
        },
        l,
      ),
    );
    expect(r.issues.map((i: MockData) => i.rule + " " + i.where)).toStrictEqual(
      [
        "token-unpublished tokens.color/red/500",
        "token-value-unpublished textStyles.label/1/semibold",
      ],
    );
  });
  it("what Figma could not read is not compared, and a reader without values compares the paths only", async () => {
    const { computeTokensVersion } = await tools();
    const l = await valuesReader({ "2.0.0": valuesFile({}) }, ["2.0.0"]);
    const noValues = plain(
      await computeTokensVersion(
        {
          tokens: {},
          textStyles: TEXT,
          values: { tokens: {}, textStyles: {} },
        },
        l,
      ),
    );
    expect(noValues.version).toBe("2.0.0");
    const old = {
      versions: l.versions,
      paths: l.paths,
    };
    const r = plain(
      await computeTokensVersion(
        {
          tokens: {},
          textStyles: TEXT,
          values: { tokens: {}, textStyles: figmaText(99) },
        },
        old,
      ),
    );
    expect(r.version).toBe("2.0.0");
  });
  it("a mode of Figma with no context of this name is not compared", async () => {
    const { computeTokensVersion } = await tools();
    const l = await valuesReader({ "2.0.0": valuesFile({}) }, ["2.0.0"]);
    const r = plain(
      await computeTokensVersion(
        {
          tokens: {},
          textStyles: TEXT,
          values: {
            tokens: {},
            textStyles: {
              "label/1/semibold": {
                "prospect-desktop": { lineHeight: 24 },
                "unknown-mode": { lineHeight: 99 },
              },
            },
          },
        },
        l,
      ),
    );
    expect(r.version).toBe("2.0.0");
  });
  it("the real reader reads each file once for the paths and the values", async () => {
    const { computeTokensVersion } = await tools();
    const doc = buttonDocument();
    doc.network = fakeNetwork({
      tags: ["2.1.0", "2.0.0"],
      files: {
        "2.0.0": valuesFile({ mobileLineHeight: 20 }),
        "2.1.0": valuesFile({ mobileLineHeight: 24 }),
      },
    });
    const p = createFakePlugin(doc);
    const reader = p.__test.createGitHubReader(1000);
    const r = plain(
      await computeTokensVersion(
        {
          tokens: {},
          textStyles: TEXT,
          values: { tokens: {}, textStyles: figmaText(24) },
        },
        reader,
      ),
    );
    expect(r.version).toBe("2.1.0");
    const files = doc.network.calls.filter((u: string) =>
      u.endsWith(".resolver.json"),
    );
    expect(files.map((u: string) => u.split("/")[5])).toStrictEqual([
      "2.0.0",
      "2.1.0",
    ]);
  });

  // what the extraction reads in Figma
  const valuesDocument = (): MockData => {
    const doc = buttonDocument();
    doc.collections = COLLECTIONS.concat([
      {
        id: "TY",
        name: "Typography",
        key: "CKT",
        modes: [
          { modeId: "md", name: "prospect-desktop" },
          { modeId: "mm", name: "prospect-mobile" },
        ],
      },
    ]);
    doc.variables = VARIABLES.map((v: MockData) =>
      v.id === "v-b7"
        ? { ...v, valuesByMode: { m1: { r: 0, g: 0, b: 0.8235, a: 1 } } }
        : v.id === "v-s"
          ? {
              ...v,
              valuesByMode: { m1: { type: "VARIABLE_ALIAS", id: "v-p16" } },
            }
          : v,
    ).concat([
      {
        id: "v-p16",
        name: "spacing/16",
        variableCollectionId: "C1",
        valuesByMode: { m1: 16 },
      },
      {
        id: "v-p24",
        name: "font/line-height/24",
        variableCollectionId: "C1",
        valuesByMode: { m1: 24 },
      },
      {
        id: "v-lh",
        name: "label/1/semibold/line-height",
        variableCollectionId: "TY",
        valuesByMode: {
          md: { type: "VARIABLE_ALIAS", id: "v-p24" },
          mm: 20,
        },
      },
      {
        id: "v-ff",
        name: "label/1/semibold/font-family",
        variableCollectionId: "TY",
        valuesByMode: { md: "Source Sans Pro", mm: "Source Sans Pro" },
      },
    ]);
    doc.styles = [
      {
        id: "S:1",
        name: "label/1/semibold",
        key: "KEY-STYLE",
        remote: true,
        fontSize: 16,
        lineHeight: { unit: "PIXELS", value: 99 },
        boundVariables: {
          lineHeight: { type: "VARIABLE_ALIAS", id: "v-lh" },
          fontFamily: { type: "VARIABLE_ALIAS", id: "v-ff" },
        },
      },
    ];
    return doc;
  };
  it("extraction: variables and text style values by mode, aliases resolved, single mode keyed with an empty name", async () => {
    const doc = valuesDocument();
    const p = createFakePlugin(doc);
    let seen: MockData = null;
    await p.__test.extract(doc.selection[0], {
      computeTokensVersion: async (inputs: MockData) => {
        seen = plain(inputs.values);
        return { version: null, issues: [] };
      },
    });
    expect(seen.tokens["color/blue/700"]).toStrictEqual({ "": "#0000d2" });
    expect(seen.tokens["spacing/small"]).toStrictEqual({ "": 16 });
    expect(seen.textStyles["label/1/semibold"]).toStrictEqual({
      "prospect-desktop": {
        fontSize: 16,
        lineHeight: 24,
        fontFamily: "Source Sans Pro",
      },
      "prospect-mobile": {
        fontSize: 16,
        lineHeight: 20,
        fontFamily: "Source Sans Pro",
      },
    });
  });
  it("extraction: the values do not change the JSON, and a variable without value is simply not compared", async () => {
    const withValues = valuesDocument();
    const a = await exportSheet(withValues);
    const b = await button();
    expect(a.text).toBe(b.text);
  });
  it("extraction to version: the value that Figma holds picks the published version", async () => {
    const doc = valuesDocument();
    doc.network = fakeNetwork({
      tags: ["2.1.0", "2.0.0"],
      files: {
        "2.0.0": valuesFile({ mobileLineHeight: 24 }),
        "2.1.0": valuesFile({ mobileLineHeight: 20 }),
      },
    });
    const p = createFakePlugin(doc);
    const reader = p.__test.createGitHubReader(1000);
    const sheet = await p.__test.extract(doc.selection[0], {
      computeTokensVersion: (inputs: MockData) =>
        p.__test.computeTokensVersion(
          {
            tokens: {},
            textStyles: { "label/1/semibold": {} },
            values: inputs.values,
          },
          reader,
        ),
    });
    expect(sheet.meta.tokensVersion).toBe("2.1.0");
  });
});

// ------------------------------------------------------------ accepting a warning
describe("Accepting a warning", () => {
  const NS = "canopee_sheets";
  const KEY = "accepted-issues";
  const variantSet = (doc: MockData) => doc.nodes[1];
  const generatedPlugin = async (doc = buttonDocument()) => {
    const { p } = await openPlugin(doc);
    await p.send({ type: "generate" });
    return { doc, p, msg: p.lastMessage() };
  };
  const warning = (msg: MockData, where: string) =>
    msg.issues.find(
      (i: MockData) => i.level === "warning" && i.where === where,
    );
  const accept = (p: MockData, i: MockData) =>
    p.send({
      type: "accept-issue",
      id: "S:100",
      rule: i.rule,
      where: i.where,
      message: i.message,
    });
  const lastOf = (p: MockData, type: string) =>
    [...p.messages].reverse().find((m: MockData) => m.type === type);
  const PADDING = "styles.root.padding.top";

  it("the key of a warning is rule|where|message", async () => {
    const { p } = await openPlugin();
    expect(
      p.__test.issueKey({ rule: "raw-value", where: "styles.a", message: "m" }),
    ).toBe("raw-value|styles.a|m");
  });
  it("accepting: the key is stored in the node of the base, the warning becomes an info with its suffix", async () => {
    const { doc, p, msg } = await generatedPlugin();
    const issue = warning(msg, PADDING);
    expect(issue).toBeTruthy();
    await accept(p, issue);
    const key = issue.rule + "|" + issue.where + "|" + issue.message;
    expect(variantSet(doc).getSharedPluginData(NS, KEY)).toBe(
      JSON.stringify([key]),
    );
    const m = lastOf(p, "issues");
    expect(m.accepted).toBe(1);
    expect(
      m.issues.some(
        (i: MockData) => i.level === "warning" && i.where === PADDING,
      ),
    ).toBe(false);
    const inJson = JSON.parse(m.json).issues.find(
      (i: MockData) => i.where === PADDING,
    );
    expect(inJson.level).toBe("info");
    expect(inJson.message).toBe(issue.message + " Accepté dans Figma.");
    expect(inJson.message.endsWith(" Accepté dans Figma.")).toBe(true);
    // the issues are sorted again: the info moved after the warnings
    const levels: string[] = JSON.parse(m.json).issues.map(
      (i: MockData) => i.level,
    );
    expect(levels).toStrictEqual(
      [...levels].sort(
        (a, b) =>
          ["error", "warning", "info"].indexOf(a) -
          ["error", "warning", "info"].indexOf(b),
      ),
    );
  });
  it("the patched JSON is identical, byte for byte, to the one of a new generation", async () => {
    const { p, msg } = await generatedPlugin();
    await accept(p, warning(msg, PADDING));
    await accept(p, warning(msg, "styles.left-icon.layout.width"));
    const patched = lastOf(p, "issues");
    await p.send({ type: "generate" });
    const again = lastOf(p, "sheet");
    expect(patched.json).toBe(again.json);
    expect(patched.json).not.toBe(msg.json);
    expect(plain(patched.summary)).toStrictEqual(plain(again.summary));
    expect(plain(patched.issues)).toStrictEqual(plain(again.issues));
    expect(plain(patched.changes)).toStrictEqual(plain(again.changes));
    expect(patched.changelog).toBe(again.changelog);
    expect(patched.accepted).toBe(2);
    expect(again.accepted).toBe(2);
  });
  it("the patched JSON keeps the chosen version", async () => {
    const { p, msg } = await generatedPlugin();
    await p.send({
      type: "choose-version",
      id: "S:100",
      keep: false,
      overhaul: false,
      sheetMd: false,
    });
    await accept(p, warning(msg, PADDING));
    const patched = lastOf(p, "issues");
    expect(JSON.parse(patched.json).meta.version).toBe("1.0.0");
  });
  it("the keys are a sorted JSON array without duplicates", async () => {
    const { doc, p, msg } = await generatedPlugin();
    const a = warning(msg, "styles.left-icon.layout.width");
    const b = warning(msg, PADDING);
    await accept(p, b);
    await accept(p, a);
    await accept(p, b);
    const keys: string[] = JSON.parse(
      variantSet(doc).getSharedPluginData(NS, KEY),
    );
    expect(keys).toHaveLength(2);
    expect(keys).toStrictEqual([...keys].sort());
    expect(new Set(keys).size).toBe(2);
  });
  it("a modified value brings the warning back, and the old key stays stored", async () => {
    const { doc, p, msg } = await generatedPlugin();
    const issue = warning(msg, PADDING);
    await accept(p, issue);
    for (const v of variantSet(doc).children) v.paddingTop = 10;
    await p.send({ type: "generate" });
    const again = lastOf(p, "sheet");
    const back = warning(again, PADDING);
    expect(back).toBeTruthy();
    expect(back.message).not.toBe(issue.message);
    expect(again.accepted).toBe(0);
    expect(
      JSON.parse(variantSet(doc).getSharedPluginData(NS, KEY)),
    ).toStrictEqual([issue.rule + "|" + issue.where + "|" + issue.message]);
    // back to the value: accepted again
    for (const v of variantSet(doc).children) v.paddingTop = 12;
    await p.send({ type: "generate" });
    expect(warning(lastOf(p, "sheet"), PADDING)).toBeUndefined();
  });
  it("Réafficher: the list is emptied and the sheet is generated again with the warnings", async () => {
    const { doc, p, msg } = await generatedPlugin();
    await accept(p, warning(msg, PADDING));
    const before = p.messages.filter(
      (m: MockData) => m.type === "sheet",
    ).length;
    await p.send({ type: "reveal-issues", id: "S:100" });
    expect(variantSet(doc).getSharedPluginData(NS, KEY)).toBe("");
    const sheets = p.messages.filter((m: MockData) => m.type === "sheet");
    expect(sheets).toHaveLength(before + 1);
    const again = sheets.at(-1);
    expect(again.accepted).toBe(0);
    expect(again.json).toBe(msg.json);
    expect(warning(again, PADDING)).toBeTruthy();
  });
  it("Réafficher for another component than the displayed one does nothing", async () => {
    const { doc, p, msg } = await generatedPlugin();
    await accept(p, warning(msg, PADDING));
    await p.send({ type: "reveal-issues", id: "S:999" });
    expect(variantSet(doc).getSharedPluginData(NS, KEY)).not.toBe("");
  });
  it("an error is never accepted, even with a key that matches", async () => {
    const { p } = await openPlugin();
    const error = {
      issue: { level: "error", rule: "read-failed", where: "w", message: "m" },
      location: { ids: [], variants: 0 },
    };
    const accepted = new Set(["read-failed|w|m"]);
    expect(
      plain(
        p.__test
          .acceptIssues([error], accepted)
          .map((s: MockData) => s.issue.level),
      ),
    ).toStrictEqual(["error"]);
    const { doc, p: q } = await generatedPlugin();
    await q.send({
      type: "accept-issue",
      id: "S:100",
      rule: "read-failed",
      where: "w",
      message: "m",
    });
    expect(variantSet(doc).getSharedPluginData(NS, KEY)).toBe("");
    expect(q.messages.some((m: MockData) => m.type === "issues")).toBe(false);
  });
  it("an unreadable list accepts nothing", async () => {
    const doc = buttonDocument();
    variantSet(doc).setSharedPluginData(NS, KEY, "pas du JSON");
    const { msg } = await generatedPlugin(doc);
    expect(warning(msg, PADDING)).toBeTruthy();
    expect(msg.accepted).toBe(0);
  });
  it("accepting does not touch the base, so an export after it is not refused", async () => {
    const { doc, p, msg } = await generatedPlugin();
    await accept(p, warning(msg, PADDING));
    expect(variantSet(doc).getSharedPluginData(NS, "export")).toBe("");
    const errors = p.messages.filter(
      (m: MockData) => m.type === "error",
    ).length;
    await p.send({ type: "record-export", id: "S:100" });
    expect(p.messages.filter((m: MockData) => m.type === "error")).toHaveLength(
      errors,
    );
    const stored = JSON.parse(
      variantSet(doc).getSharedPluginData(NS, "export"),
    );
    expect(stored.issues.find((i: MockData) => i.where === PADDING).level).toBe(
      "info",
    );
  });
  it("a write of plugin data on the component does not make the JSON stale", async () => {
    const { p } = await openPlugin();
    const root = { id: "S:100" };
    const ids = new Set(["S:100"]);
    const change = (properties: string[]) => ({
      type: "PROPERTY_CHANGE",
      id: "S:100",
      node: root,
      properties,
    });
    expect(p.__test.concernsComponent(change(["pluginData"]), root, ids)).toBe(
      false,
    );
    expect(
      p.__test.concernsComponent(change(["x", "pluginData"]), root, ids),
    ).toBe(false);
    expect(p.__test.concernsComponent(change(["name"]), root, ids)).toBe(true);
    expect(
      p.__test.concernsComponent(change(["name", "pluginData"]), root, ids),
    ).toBe(true);
  });
});
