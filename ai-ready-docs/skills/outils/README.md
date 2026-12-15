# Outils des skills

Ces scripts servent aux skills de ce dossier. Ils comparent un composant tel que Figma le décrit, dans le JSON de sa fiche, au composant tel que Storybook l'affiche. Ils lisent aussi l'API du code et les dépendances entre composants.

Ils demandent Node.js et Chrome. Avant le premier usage, lancer `npm ci` dans ce dossier. Les scripts ouvrent Chrome sans fenêtre, et ne téléchargent aucun navigateur. Chaque script affiche son aide avec `--aide`. Les tests se lancent avec `npm test`.

| Script | Ce qu'il fait |
|---|---|
| `lire-storybook.mjs` | Liste les stories d'un composant et leurs arguments. |
| `lire-plugin-copilot.mjs` | Lit les props de chaque composant dans le plugin Copilot de Canopée. Storybook n'en liste souvent qu'une partie. |
| `comparer.mjs` | Contrôle les noms, la couverture des variantes, les valeurs et les design tokens, puis capture chaque variante dans Storybook. |
| `figma/lister-variantes.js` | Liste les variantes d'un composant et leur id, dans Figma, par le bridge de Figma Console. |
| `capturer-figma.mjs` | Range les captures Figma de chaque variante sous le même nom que les captures Storybook. |
| `diff-pixels.mjs` | Compare chaque capture Figma à sa capture Storybook, et colore les zones qui diffèrent. |
| `comportement.mjs` | Rejoue des contrôles de clavier, de focus et d'attributs dans Storybook. |
| `dependances.mjs` | Liste les composants qu'un composant utilise, et ceux qui l'utilisent. |

## Exporter les variantes de Figma

L'API de Figma ne lit la librairie qu'avec un jeton d'accès personnel autorisé sur ce fichier. Les captures passent donc par le bridge de Figma Console, dans Figma Desktop, avec le fichier de la librairie ouvert.

1. L'agent colle [figma/lister-variantes.js](figma/lister-variantes.js) dans `figma_execute`, après avoir remplacé `FIGMA_KEY` par `meta.figmaKey` du JSON. Pour une partie des variantes, il remplit aussi `FILTRE`, avec les mêmes valeurs que le `--filtre` de `comparer.mjs`. Il enregistre le champ `result` de la réponse dans `<dossier de travail>/figma-variantes.json`.
2. Il exporte les variantes avec `figma_export_assets`, par lots de 50 : `nodeIds` pris dans ce fichier, `format` PNG, `scale` 2, `fileName` `{id}`, `outputDir` `<dossier de travail>/figma-brut`.
3. Il lance `node capturer-figma.mjs --fiche <dossier de la fiche> --bridge <dossier de travail>/figma-brut --variantes <dossier de travail>/figma-variantes.json --filtre "<même filtre>" --sortie <dossier de travail>`.

Avec un jeton d'accès personnel autorisé sur la librairie, `capturer-figma.mjs` exporte aussi les variantes seul, par l'API, sans `--bridge`.

## Le fichier de correspondance

Il dit comment afficher chaque variante de Figma dans Storybook. L'agent l'écrit d'après la rubrique Code de la fiche, son tableau des écarts et les arguments lus par `lire-storybook.mjs`.

```json
{
  "story": "components-button--playground",
  "args": { "children": "Label" },
  "largeur": 1280,
  "props": { "hierarchy": "variant", "colorScheme": "variant", "disabled": "disabled", "label": "children" },
  "sansEquivalent": { "size": "Le code n'a qu'une taille." },
  "argsIgnores": ["onClick", "className"],
  "regles": [
    { "quand": { "hierarchy": "primary", "colorScheme": "default" }, "args": { "variant": "primary" } },
    { "quand": { "state": "hover" }, "etat": "hover" },
    { "quand": { "breakpoint": "0" }, "largeur": 375 },
    { "quand": { "breakpoint": "1024" }, "largeur": 1280 },
    { "quand": { "hierarchy": "tertiary", "colorScheme": "inverse" }, "absent": "Le code n'a pas de variante tertiary en colorScheme=inverse." }
  ],
  "libelle": { "selecteur": "button", "texte": "Label" },
  "calques": { "root": "button", "label": "button", "left-icon": null }
}
```

| Clé | Rôle |
|---|---|
| `composant` | Le nom du composant dans le code, quand il diffère de celui de Figma, comme Modal pour Dialog. `comparer.mjs` s'en sert pour lire son API avec `--api`. |
| `story` | La story qui affiche le composant, de préférence celle dont les arguments se règlent tous. |
| `args` | Les arguments posés pour toutes les variantes, comme le libellé par défaut de Figma. |
| `largeur` | La largeur de la fenêtre, en pixels, quand aucune règle n'en donne. |
| `props` | Le nom, dans le code, de chaque propriété de Figma. |
| `sansEquivalent` | Les propriétés de Figma que le code n'a pas, avec la raison. |
| `argsIgnores` | Les arguments du code à ne pas signaler, comme les fonctions. |
| `regles` | Pour les variantes dont les valeurs correspondent à `quand` : les `args` à poser, l'`etat` à forcer (`hover`, `focus`, `focus-visible`, `active`), la `largeur` de la fenêtre, une autre `story`, ou `absent` avec la raison. Les règles qui correspondent s'additionnent, dans l'ordre. |
| `cibleEtat` | Facultatif. Le sélecteur CSS de l'élément qui reçoit l'état forcé par `etat`, relatif à la racine de la story. Sans lui, l'état vise la racine. À utiliser quand le CSS réagit à un élément intérieur, comme `.af-toggle:has(:focus-visible)`, où c'est l'`input` caché qui a le focus : `".af-toggle__root"`. |
| `libelle` | Facultatif. Le texte à afficher dans un élément avant les mesures et les captures, quand la story ajoute du texte au libellé, comme « Label primary ». Sans lui, le diff de pixels compare deux textes différents. |
| `calques` | Le sélecteur CSS de chaque calque du JSON, à partir de la racine de la story. `root` est obligatoire. `null` marque un calque sans équivalent. `lire-storybook.mjs --html <story>` affiche le HTML de la story, pour trouver ces sélecteurs. |

Une valeur de `quand` s'écrit comme dans Figma, entre guillemets : `"true"`, et non `true`. Une valeur qui est celle par défaut dans Figma n'a pas besoin de règle. Pour une clé qui n'est pas une propriété du JSON, comme breakpoint, la valeur par défaut est celle de la variante par défaut, dans `styles.default.when`. Une propriété de Figma que le code n'a pas encore va dans `sansEquivalent`, avec la raison « Pas encore dans le code ».

`comparer.mjs` compare chaque style de Figma à la même propriété CSS. Un trait que Figma trace par un fond, et le code par une bordure, ressort donc en écart de fond. Avant de conclure sur un écart de fond ou de bordure, mieux vaut lire le CSS de la story. Les tailles (`width`, `height`, `min-*`, `max-*`) comptent la marge intérieure et la bordure, comme dans Figma, même quand le code utilise `box-sizing: content-box`.

## Les contrôles de comportement

L'agent les écrit d'après les rubriques Comportement et Accessibilité de la fiche, un contrôle par règle vérifiable dans le navigateur.

```json
[
  {
    "nom": "Un bouton désactivé n'est pas atteignable au clavier",
    "story": "components-button--playground",
    "args": { "children": "Label", "disabled": true },
    "etapes": [{ "touche": "Tab" }],
    "attendu": { "focus": "body", "attribut": { "selecteur": "button", "nom": "disabled", "valeur": "" } }
  }
]
```

Une étape est une `touche` du clavier, comme `Tab` ou `Enter`, un `clic` ou un `survol` sur un sélecteur. Sur un élément qui ne reçoit pas les clics, comme un bouton désactivé, le clic est forcé, et le résultat le note.

| Clé de `attendu` | Ce qu'elle vérifie |
|---|---|
| `focus` | L'élément qui a le focus. `body` veut dire qu'aucun ne l'a. |
| `focusVisible` | L'anneau de focus du clavier est affiché (`true`) ou non (`false`). |
| `attribut` | La valeur d'un attribut. `null` veut dire que l'attribut doit être absent. |
| `aria` | Un texte de l'arbre d'accessibilité, comme `button "Label"`. |
| `style` | La valeur calculée d'une propriété CSS, comme `rgb(51, 51, 255)`, ou un design token de Figma, comme `token:color/blue/400`. |
| `action` | Une action de Storybook, comme `onClick`, a été appelée (`"appelee": true`) ou non (`false`) pendant les étapes. Un bouton désactivé ne doit pas appeler `onClick`. |
| `present`, `absent` | Un élément existe, ou n'existe pas, dans la story. Exemple : pas de `Spinner` dans un bouton désactivé. |

## Les écarts connus

Un écart que le designer confirme comme voulu se note dans une liste, que `comparer.mjs` lit avec `--ecarts-connus`. Il passe alors dans une partie à part du rapport.

```json
[
  { "variante": "hierarchy=primary", "calque": "root", "propriete": "radius", "raison": "Le code arrondit à 32 px, ce qui donne la même forme de pilule." }
]
```

`variante` est facultative : sans elle, l'écart vaut pour toutes les variantes.
