# Format du JSON d'un composant

Le JSON est la partie de la fiche qui décrit le composant tel qu'il existe dans Figma : ses propriétés, ses variantes, sa structure et ses styles. Il est généré depuis Figma par le plugin « Canopée, composants », jamais écrit à la main. L'usage, le fonctionnel et le code sont dans le Markdown, qui suit la trame commune à toutes les fiches. Les deux fichiers restent séparés.

Version du format : 0.9.

## Les principes

- Le JSON suffit à reconstruire le composant dans Figma. Si une information manque pour le refaire à l'identique, elle manque au JSON.
- Il ne contient que ce que Figma sait. Ce que traite le Markdown n'y figure pas : description, rôle, règles, exemples, interdits, correspondance avec le code.
- Il nomme, il ne recopie pas. Une couleur, une marge ou une typo s'écrit par le nom de sa variable ou de son style. Une valeur brute est signalée comme un défaut. Quand aucun token ne convient, comme pour une hauteur que le code écrit aussi en pixels, la valeur reste brute. Le JSON la signale quand même, et le Markdown dit pourquoi dans sa rubrique Décisions.
- Il reprend les noms de Figma tels quels, ceux de la nomenclature.
- Il est déterministe. Le même composant donne toujours le même fichier, dans le même ordre.

## La forme du fichier

- Un fichier par composant, à côté de son Markdown. Exemple : `button.json` et `button.md`. Le JSON d'un sous-composant sans Markdown à lui est rangé dans le dossier du composant qui l'utilise. Exemple : `_selectlist.json`, dans le dossier de Select.
- Des clés en anglais et en camelCase. Les noms de propriétés et de calques sont ceux de Figma.
- Pas de date de génération dans le fichier, sinon il changerait à chaque export. La date va dans le message du dépôt.

```json
{
  "formatVersion": "0.9",
  "meta": { },
  "api": { },
  "variants": [ ],
  "structure": { },
  "styles": { },
  "tokens": { },
  "textStyles": { },
  "components": { },
  "modeCollections": { },
  "issues": [ ],
  "_tool": "canopee-export-components 0.9.0"
}
```

- `_tool` est la dernière clé du fichier. Elle donne le nom du plugin qui a généré le JSON, suivi de sa version. Elle ne compte pas dans le calcul de la version du composant.

## meta

L'identité du composant.

```json
"meta": {
  "name": "Button",
  "version": "1.0.0",
  "tokensVersion": "2.0.0",
  "codeVersion": "3.0.0",
  "type": "atom",
  "figmaKey": "…",
  "library": "B2C",
  "documentationLinks": ["https://…"]
}
```

- `version` est la version du composant, propre à lui. Le plugin la calcule à chaque export, en comparant le composant et ses sous-composants sans Markdown au dernier export. Un tel sous-composant exporté seul reçoit aussi une version dans son JSON, mais cette version ne compte pas : seule celle de son composant fait foi. Un composant imbriqué qui a sa propre fiche, comme le Button d'un Dialog, garde sa propre version. Une modification à l'intérieur du Button ne change pas la version du Dialog : seul compte ce que le Dialog règle sur l'instance du Button, comme sa variante ou son texte. `version` vaut `null` dans un JSON extrait par le script du bridge, qui ne la calcule pas.
- `tokensVersion` est la première version publiée de Canopée dont le fichier de design tokens contient tous les tokens et styles de texte du composant, avec les mêmes valeurs que dans Figma. Elle vaut `null` quand aucune version ne convient ou que le plugin n'a pas pu la calculer, et un défaut dit pourquoi.
- `codeVersion` est la version de Canopée en production au moment de l'export : la plus récente version publiée, hors version de test. Dans le code, tous les composants portent la version globale de Canopée, donc tous les JSON d'un même export ont la même `codeVersion`. Elle ne dit pas si le code suit déjà la version design du composant : c'est le rôle du tableau des écarts de la fiche. Elle vaut `null` quand le plugin n'a pas pu la lire, et un défaut dit pourquoi.
- `tokensVersion` et `codeVersion` ne comptent pas dans le calcul de `version`. Elles changent quand Canopée publie une nouvelle version : les JSON sont donc réexportés après chaque version publiée.
- `templateLevel` vaut `block`, `section` ou `page` pour un template, selon sa page dans la librairie Figma. Un composant n'a pas ce champ.
- `type` vaut `atom`, ou `composed` quand le composant expose une autre instance dans le panneau de Figma. `extends` nomme alors la première instance exposée qui porte un texte ou dépasse 48 px, comme un Button, et sinon la première instance exposée. Pour un template, il vaut `template`, et `extends` reste écrit si le template est bâti sur un autre composant.
- `figmaKey` est la clé du composant dans la librairie. Elle permet de retrouver le vrai composant. Elle vaut `null` quand Figma ne donne pas de clé au composant.
- `library` vaut `B2C`, la librairie Figma du composant.
- `documentationLinks` reprend les liens de documentation renseignés sur le composant dans Figma, dont celui de sa fiche.
- `breakpoints` liste, du plus petit au plus grand, les largeurs d'écran en pixels à partir desquelles le rendu change, d'après la propriété breakpoint de Figma. Exemple : `[0, 1024]`. Un composant qui garde le même rendu sur toutes les largeurs d'écran n'a pas ce champ.

## api

Les propriétés, dans l'ordre de la nomenclature.

```json
"api": {
  "props": {
    "hierarchy": { "type": "enum", "enum": ["primary", "secondary", "tertiary"], "default": "primary" },
    "disabled": { "type": "enum", "enum": ["false", "true"], "default": "false" },
    "showLeftIcon": { "type": "boolean", "default": false, "controls": [{ "layer": "left-icon", "attribute": "visible" }] }
  }
}
```

- `enum` pour une variante, `boolean` pour un booléen. Les textes, les swaps et les slots sont décrits dans `structure.slots`.
- `exposed` liste les instances exposées dans le panneau de Figma, dans toutes les variantes, une seule fois chacune, dans l'ordre des calques de la variante par défaut, puis des autres, avec les propriétés que le panneau du composant affiche pour chacune. Exemple : le FormLabel et les deux HelperText d'un TextInput. Une icône exposée n'y figure pas. Un petit composant qui a ses propres propriétés, comme un Button, y figure.
- `controls` dit quel calque la propriété règle, et comment : `visible` règle l'affichage du calque, `text` son texte, `component` le composant placé dans une instance.
- Les booléens ne figurent pas dans `variants`, qui ne liste que les combinaisons de variantes.
- La propriété breakpoint ne figure pas dans `props`. Dans le code, c'est la largeur de l'écran qui choisit le rendu, sans prop à régler. Ses valeurs se lisent dans `meta.breakpoints`.
- Les identifiants internes de Figma ne sont pas repris, parce qu'ils changent d'un fichier à l'autre.

## variants

La liste des combinaisons qui existent dans Figma, avec leur position dans l'ensemble.

```json
"variants": [
  { "values": { "state": "default", "disabled": "false", "hierarchy": "primary", "colorScheme": "default" }, "position": [64, 64] }
]
```

- Une combinaison absente n'est pas un interdit, c'est souvent une variante que personne n'a faite. Les interdits se déclarent dans le Markdown.
- `position` sert à reconstruire l'ensemble avec la même disposition.

## structure

Les calques, les contenus que l'usage remplit, et les composants imbriqués.

```json
"structure": {
  "slots": {
    "label": { "as": "children", "default": { "text": "Label" }, "controls": [{ "layer": "label", "attribute": "text" }] },
    "leftIcon": { "accepts": "Instance", "default": { "swap": "icon/account-balance" }, "preferred": ["icon/account-balance"], "controls": [{ "layer": "left-icon", "attribute": "component" }] }
  },
  "trees": [
    { "when": {}, "tree": [
      { "name": "left-icon", "type": "instance", "component": "icon/account-balance" },
      { "name": "label", "type": "text" },
      { "name": "right-icon", "type": "instance", "component": "icon/account-balance" }
    ] },
    { "when": { "state": "focus" }, "tree": [ ] }
  ],
  "uses": [ ]
}
```

- `slots` décrit les propriétés de texte, de swap et de slot, sous leur nom de propriété dans Figma, avec leur valeur par défaut. Un texte porte son contenu par défaut dans `default.text`. Un swap porte `default.swap` et, quand Figma en propose, la liste `preferred` des composants proposés.
- `as` vaut `children` pour un texte et `slot` pour un slot de Figma. `accepts` vaut `Instance` pour un swap : la propriété échange une instance de composant.
- `controls` relie une propriété au calque qu'elle règle, par le nom du calque (`layer`) et ce qu'elle y règle (`attribute`) : `text` pour le contenu d'un texte, `visible` pour l'affichage, `component` pour le composant d'une instance, et `slotContentId` pour le contenu d'un slot.
- `trees` donne l'arbre des calques. Quand la structure change selon les variantes, un arbre par cas, conditionné par `when`. Une valeur de `when` peut être une liste : la condition vaut alors pour toute variante dont la valeur figure dans la liste. Exemple : `"size": ["large", "medium"]`. L'arbre dont le `when` correspond le plus précisément à la variante s'applique en entier, et l'arbre de `when` vide vaut pour les autres. L'anneau de focus n'existe par exemple qu'en focus.
- Un arbre s'applique aux seules variantes qui ont sa structure de calques. Quand le choix par `when` ne donne pas à un arbre exactement ses variantes, l'arbre porte un `when` vide et liste ses variantes dans `configs`, avec leurs valeurs, comme dans `variants`. Ce `when` vide n'en fait pas l'arbre des autres variantes : l'arbre ne vaut que pour celles de `configs`, et passe avant les arbres choisis par leur `when`. Exemple : dans un Button en chargement, la couleur du _Spinner, notée dans ses `values`, dépend à la fois de hierarchy et de colorScheme, et aucun `when` ne désigne ces combinaisons.
- `hidden: true` signale un calque masqué par défaut. Figma ne donne pas le réglage Fill d'un calque masqué : dans chaque variante où un calque est masqué, le JSON lui donne une largeur fixe, même s'il est en Fill dans Figma, sans la signaler comme valeur brute.
- `uses` liste tous les composants imbriqués dans les calques propres du composant, qu'ils soient ou non dans un ensemble de variantes, sans doublon et triés par nom. Ils sont cités par référence, leur intérieur est décrit dans leur propre JSON.
- Les arbres et les slots nomment les composants. Leur clé se lit dans l'index `components`.
- Une instance d'un composant à variantes porte aussi `values`, les valeurs de la variante utilisée. Exemple : `{ "name": "spinner", "type": "instance", "component": "_Spinner", "values": { "colorScheme": "inverse", "size": "small", "_animation": "1" } }`.
- Quand le composant change un texte, un booléen ou un swap de l'instance par rapport à sa valeur par défaut, l'instance porte aussi `properties`. Un texte s'écrit `{ "text": … }`, un swap `{ "swap": … }` avec le nom du composant placé, et un booléen par sa valeur. Les propriétés sont triées par nom. Exemple : `"properties": { "label": { "text": "Importer fichier" }, "leftIcon": { "swap": "icon/arrow-forward" }, "showLeftIcon": true }`. Une instance laissée à ses valeurs par défaut n'a pas ce champ.

## styles

Les styles en cascade : ceux de la variante par défaut, puis ce qui change selon les valeurs des propriétés.

```json
"styles": {
  "default": {
    "when": { "state": "default", "disabled": "false", "hierarchy": "primary", "colorScheme": "default", "breakpoint": "0" },
    "root": {
      "background": { "token": "color/blue/700" },
      "radius": { "token": "border/radius/full" },
      "padding": { "top": { "token": "spacing/12" } },
      "layout": { "direction": "row", "mainAlign": "center", "crossAlign": "center", "clip": false, "minHeight": { "token": "size/48" } }
    },
    "label": { "textColor": { "token": "color/white" }, "textStyle": "label/1/semibold", "layout": { "sizingH": "fill", "textAlignVertical": "center" } },
    "left-icon/vector": { "background": { "token": "color/white" } }
  },
  "overrides": [
    { "when": { "state": "hover", "hierarchy": "primary", "colorScheme": "default" }, "styles": { "root": { "background": { "token": "color/blue/800" } } } }
  ]
}
```

- Une surcharge vaut pour toutes les variantes dont les valeurs correspondent à son `when`, qui ne cite que les propriétés utiles. Chaque champ qu'elle cite, comme `layout` ou `padding`, remplace en entier celui du style par défaut. Un champ qu'elle ne cite pas reste celui du défaut, et `null` retire une valeur.
- Quand plusieurs calques d'un même composant portent le même nom, leurs clés dans `styles` prennent un suffixe, `-1`, `-2`, dans l'ordre des calques de la variante. Exemple : `content-1` et `content-2`. Les arbres gardent le nom du calque, sans suffixe.
- Une variante part du style par défaut et reçoit toutes les surcharges qui lui correspondent. Deux surcharges qui correspondent à une même variante ne se contredisent jamais : l'ordre ne compte pas.
- Une valeur reliée à une variable s'écrit `{ "token": … }`, une valeur brute `{ "raw": … }`, signalée aussi dans `issues`. Les largeurs et hauteurs fixes brutes sont signalées elles aussi, avec cinq exceptions. Un calque masqué garde la taille fixe que Figma lui donne. La taille du composant lui-même suit son conteneur dans une maquette, et une taille minimale ou maximale garde la mise en page. Un calque absolu étiré sur l'axe concerné suit son parent. Une forme, un groupe (ellipse, vecteur, rectangle...) ou un élément affiché par le navigateur, comme le curseur (native/), garde la taille de son tracé.
- Une couleur reliée à une variable mais pas tout à fait opaque garde son opacité, entre 0 et 1, à côté du token. Exemple : `{ "token": "color/blue/700", "opacity": 0.2 }`.
- Les marges intérieures (`padding`) et l'espacement (`gap`) ne s'écrivent que pour un calque en auto-layout. Sans auto-layout, Figma ne les applique pas.
- La typo s'écrit par le nom du style de texte, `textStyle`. Sa clé se lit dans l'index `textStyles`.
- `layout.clip` dit si la racine coupe ce qui dépasse. Il est toujours écrit sur la racine.
- Un calque posé en absolu porte ses `constraints`, par exemple `{ "horizontal": "stretch", "vertical": "stretch" }`, à côté de `absolute`, `x` et `y`.
- Un calque de texte porte son `layout` quand il s'écarte des valeurs par défaut de Figma : `sizingH` et `sizingV` (`fixed`, `hug` ou `fill`, `hug` par défaut), et `textAlignVertical` (`top` par défaut). Un texte sans `layout` est en `hug` et aligné en haut.
- La couleur d'une icône se note sur son vecteur : `left-icon/vector` désigne le premier vecteur de l'instance placée dans le calque `left-icon`, là où Figma pose la couleur. Seule une icône, ou un autre élément sans JSON, porte une clé en `/vector`. Le nom de ces éléments commence par `icon/`, `pictogram/`, `logo/`, `flag/` ou `native/`. Le JSON d'un Dialog ne note donc pas la couleur des icônes de son Button : c'est le JSON du Button qui la donne.
- Le calque d'une instance imbriquée porte tous les styles que Figma lit sur l'instance. Le composant n'en règle que trois : la taille dans la mise en page (`sizingH`, `sizingV`), la position en absolu et l'opacité. Les autres, comme le fond ou les marges, recopient ceux du composant imbriqué.
- Les modes de variables fixés sur le composant, comme le mode mobile de la typographie, se notent aussi ici. La clé de leur collection se lit dans l'index `modeCollections`.
- Pour un composant qui a des breakpoints, le style par défaut est celui du plus petit, le mobile, même si Figma propose le desktop par défaut. Une surcharge dont le `when` cite un breakpoint plus grand vaut à partir de cette largeur, comme une media query du code.

## tokens

Chaque variable utilisée, une seule fois, avec sa librairie, sa collection et sa clé.

```json
"tokens": {
  "color/blue/700": { "library": "Fondations Canopée", "collection": "Primitive", "key": "…" }
}
```

## textStyles

Chaque style de texte utilisé, une seule fois, avec sa clé.

```json
"textStyles": {
  "label/1/semibold": { "library": null, "key": "…" }
}
```

## components

Chaque composant cité dans le JSON y figure une seule fois, avec sa clé, et la liste est triée par nom. Un composant est cité s'il est imbriqué dans les calques, proposé dans un swap, ou placé par un swap dans les `properties` d'une instance imbriquée.

```json
"components": {
  "icon/account-balance": { "library": null, "key": "…" }
}
```

- La clé est celle du composant utilisé. Pour un composant à variantes, c'est la clé de l'ensemble de variantes, la même que `meta.figmaKey` dans sa propre fiche.
- Figma ne donne pas le nom de la bibliothèque d'un composant ou d'un style qui vient d'une autre bibliothèque. `library` vaut alors `null`, et la clé suffit pour le retrouver.

## modeCollections

Chaque collection de variables dont le composant fixe un mode, avec sa bibliothèque et sa clé.

```json
"modeCollections": {
  "Typography": { "library": "Fondations Canopée", "key": "…" }
}
```

## issues

Les défauts repérés par l'export : une valeur brute, une image ou un dégradé non repris, un écart à la nomenclature, un texte non relié à sa propriété, un design token ou un style de texte absent des versions publiées de Canopée...

Chaque défaut a un `level` (`error`, `warning` ou `info`), une `rule` qui le nomme, un `where` qui dit où il se trouve, et un `message`. Un défaut de style porte aussi `occurrences`, le nombre de variantes où il apparaît. Il est absent quand le défaut ne se retrouve dans aucune variante.

Un avertissement que le designer a accepté dans le plugin passe en `info`, et son `message` se termine par « Accepté dans Figma. ».

```json
{ "level": "warning", "rule": "raw-value", "where": "styles.root.padding.top", "message": "Valeur brute (12) : la relier à une variable.", "occurrences": 50 }
```

## La validation

Le format se valide par un double aller-retour :

- par script, qui reconstruit le composant depuis le seul JSON puis l'exporte à nouveau. Les deux JSON doivent être identiques. Ça prouve que le format est complet ;
- par une IA, qui reçoit le JSON et reconstruit le composant dans Figma. Ça prouve que le format est compréhensible.

Chaque écart restant est nommé : un défaut du composant, un champ qui manque au format, ou ce que le format ne porte pas volontairement.
