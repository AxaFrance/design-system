---
name: verifier-coherence-composant
description: Vérifier que la documentation d'un composant de Canopée est cohérente, après une modification de ce composant ou de sa fiche. L'agent compare Figma à la fiche, le Markdown au JSON, la fiche aux règles et à toutes les autres fiches, et la rubrique Code au code de main, puis contrôle les liens et la rédaction. À lancer après chaque modification d'un composant ou de sa fiche. Complète verifier-coherence-canopee, qui vérifie toute la librairie.
---

# Vérifier la cohérence d'un composant

Une modification d'un seul composant peut créer une contradiction loin de lui : une autre fiche qui revendique le même usage, une règle commune qui dit l'inverse, une ligne de code citée qui a changé. Ce skill vérifie, pour un composant donné, que tous ces endroits disent la même chose. L'agent IA qui le suit corrige ce qui ne demande aucun choix, et pose les choix de conception au designer.

Ce skill complète deux autres skills. [verifier-coherence-canopee](../verifier-coherence-canopee/SKILL.md) fait des contrôles proches sur toute la librairie, avant une publication, sans comparer la rubrique Code au code. [controler-composant-figma](../controler-composant-figma/SKILL.md) contrôle la construction du composant et de ses instances dans Figma.

Ce skill demande :
- un clone du repo AxaFrance/design-system, sur la branche où l'équipe fait évoluer la documentation, aujourd'hui `ai-ready-docs` ;
- Node.js, pour lancer `check-sheet.mjs` ;
- Figma Desktop, avec le fichier de la librairie B2C au premier plan, le serveur MCP Figma Console, branché sur l'agent IA, et son plugin Desktop Bridge, ouvert dans le fichier. Les deux s'installent depuis https://github.com/southleft/figma-console-mcp. Sans eux, l'agent saute le contrôle 1 et le dit au designer.

Les chemins partent du dossier `ai-ready-docs/`. L'agent lance `grep` depuis `ai-ready-docs/`, `check-sheet.mjs` depuis le dossier du plugin, et `git` depuis la racine du clone. Il corrige les fiches dans le clone. Dans les commandes, `<Nom>` est le nom du composant dans Figma, `<nom>` le nom du dossier de sa fiche, comme `switch`, et `<NomDuCode>` son nom dans le code, donné par la rubrique Code de la fiche.

## Préparer

1. L'agent lit la fiche du composant, `b2c/composants/<nom>/<nom>.md`, et son JSON, `<nom>.json`. Il note les noms qui désignent le composant : `<Nom>`, `<NomDuCode>`, et les noms de sa rubrique Noms à ne pas employer.
2. Il lit les écarts connus de [verifier-coherence-canopee](../verifier-coherence-canopee/ecarts-connus.md). Ces écarts sont voulus, ou déjà notés en point ouvert : l'agent ne les signale pas.
3. Il lit la [trame des fiches](../../b2c/composants/trame-fiche-composant.md), rubrique « Les règles d'écriture » comprise.

## Les six contrôles

### 1. Figma face à la fiche

L'agent lit le composant dans Figma, avec des scripts courts en lecture seule, et ne modifie rien dans Figma pendant ce contrôle. Il passe toujours à `figma_execute` la clé du fichier ouvert, que donne `figma_get_status`. Pour une branche de la librairie, c'est la clé qui suit `/branch/` dans l'URL, et non celle de la librairie principale. Il cherche ensuite l'ensemble de variantes dont la clé vaut `meta.figmaKey` dans le JSON.
- Chaque `propriété=valeur` et chaque nom de propriété cité dans la fiche existe dans Figma.
- Les valeurs citées dans la fiche correspondent à ce que Figma porte dans les variantes concernées : tailles, couleurs, icônes, styles de texte, arrondis, marges et contrastes. L'agent recalcule un contraste cité en cas de doute.
- Le JSON est à jour : les propriétés, les icônes et les couleurs de Figma sont celles du JSON.
- La description du composant est la même dans Figma, dans la propriété Description de son en-tête, une instance nommée « Header Composants » posée dans le même cadre que l'ensemble de variantes, et dans la première phrase de la rubrique Description de la fiche.
- Le lien de documentation du composant dans Figma mène à sa fiche sur `main`.

### 2. Le Markdown face au JSON

Depuis `plugins-figma/plugin-export-components/`, l'agent lance `node scripts/check-sheet.mjs ../../b2c/composants/<nom>/<nom>.md ../../b2c/composants/<nom>/<nom>.json`. Il rapporte chaque erreur et chaque remarque.

### 3. La fiche face aux règles

L'agent compare la fiche aux pages de `regles/` et de `fondations/` : l'ordre des propriétés dans le panneau de Figma, que le JSON reprend, leurs valeurs, les noms à éviter, les calques, la version et les décisions, le pattern d'interaction, l'anneau de focus, les couleurs des titres et des icônes, les styles de texte. Il vérifie aussi que la fiche suit sa trame : toutes les rubriques, dans l'ordre, et la consigne « Pour l'IA qui lit cette fiche » mot pour mot.

### 4. La fiche face à toutes les autres

Une modification peut contredire n'importe quelle fiche, pas seulement les voisines. L'agent passe donc en revue toutes les fiches de `b2c/composants/` et toutes les pages de `regles/` et de `fondations/`, de quatre façons.
- Les lignes qui citent le composant : `grep -rn -w --include='*.md' -e "<Nom>" -e "<NomDuCode>" b2c regles fondations | grep -v '^b2c/composants/<nom>/'`, avec un `-e` de plus pour chaque nom de sa rubrique Noms à ne pas employer. Chaque ligne trouvée dit la même chose que la fiche du composant. L'agent vérifie aussi que la fiche du composant n'emploie aucun nom que la rubrique Noms à ne pas employer d'une autre fiche écarte, comme « Button tertiary » au lieu de « Button en hierarchy=tertiary ».
- Les usages : l'agent lit en entier les rubriques « À utiliser pour » et « À ne pas utiliser pour » de chaque fiche. Deux fiches ne revendiquent pas le même cas. Chaque puce compte pour son cas principal, pas pour un exemple qu'elle cite. Quand la fiche du composant renvoie un cas vers une autre fiche, comme « prendre Checkbox », la fiche Checkbox compte ce cas dans « À utiliser pour ». À l'inverse, un cas qu'une autre fiche renvoie vers le composant figure dans « À utiliser pour » de sa fiche.
- Les décisions et les points ouverts des autres fiches qui parlent du composant. Ils ne contredisent pas une décision plus récente de sa fiche.
- L'index `b2c/composants/README.md` liste le composant, et ses liens mènent à des fichiers qui existent.

### 5. La rubrique Code face au code de main

L'agent lit le code sur `main`, jamais dans la branche de travail. Depuis la racine du clone, il lance `git fetch origin`, retrouve chaque fichier cité avec `git ls-tree -r --name-only origin/main | grep '/<fichier>$'`, puis le lit avec `git show origin/main:<chemin>`. Les composants sont dans `packages/canopee-react/`, leurs styles dans `packages/canopee-css/`. Si un nom existe dans plusieurs dossiers, l'agent prend celui de `prospect-client`.
- Le chemin d'import et chaque prop citée existent, avec les valeurs que donne le tableau des écarts.
- Les exemples de code n'emploient que des props qui existent.
- Chaque référence `fichier:ligne`, dans toute la fiche, montre bien ce que dit la phrase. Une ligne décalée se corrige sans choix. Une phrase qui n'est plus vraie revient au designer.
- Chaque point ouvert qui décrit un écart du code existe encore. Si le code l'a corrigé, l'agent propose au designer de retirer le point ouvert. À l'inverse, un écart entre Figma et le code qu'aucun point ouvert ne décrit revient au designer, avec la proposition d'un point ouvert.

### 6. Les liens et la rédaction

- Chaque lien de la fiche répond. Un lien Storybook répond même quand la story n'existe pas : l'agent cherche donc l'identifiant qui suit `path=/docs/` dans le fichier `index.json` de ce Storybook. Un lien vers `main` qui ne répond pas se signale à part, sans compter comme une erreur, si `git cat-file -e origin/main:<chemin>` confirme que la fiche n'y est pas encore. De même, une story qui existe dans le Storybook `next` mais pas encore dans `latest` se signale à part.
- L'agent relit la fiche du composant, et les lignes qu'il a changées ailleurs, avec la rubrique « Les règles d'écriture » de la trame. S'y ajoutent ces règles : chaque phrase se comprend sans le reste de la page, un mot garde un seul sens, aucun pronom n'a d'antécédent ambigu, et chaque affirmation sur le comportement du code, dans les décisions et les points ouverts, cite sa source.

## Trier les résultats

L'agent range chaque point signalé dans une de ces trois catégories, comme le fait [verifier-coherence-canopee](../verifier-coherence-canopee/SKILL.md).
- Une correction sans choix de conception, comme une faute de frappe, un lien cassé, une ligne de code décalée, un nom cité qui n'existe plus ou une source ajoutée à un point ouvert. L'agent la fait, puis la signale en une ligne.
- Un écart que le designer confirme comme voulu. L'agent l'ajoute aux écarts connus de verifier-coherence-canopee, avec la raison donnée par le designer.
- Un choix de conception, comme une couleur, une icône, un usage disputé entre deux fiches, une règle écrite à deux endroits ou une affirmation dont l'agent ne trouve pas la source. L'agent le présente au designer, un point à la fois, avec une recommandation, et attend son accord pour l'appliquer.

L'agent ne modifie une autre fiche qu'avec l'accord du designer, sauf pour une correction sans choix.

## Terminer

1. Si le JSON est en retard sur Figma, ou si le designer a modifié Figma pendant la vérification, l'agent réexporte le JSON du composant. Il suit la partie « Exporter tous les composants depuis le bridge » du [README du plugin « Canopée, composants »](../../plugins-figma/plugin-export-components/README.md), avec `--ids` et l'id de l'ensemble de variantes. Il demande d'abord au designer s'il garde la version, avec `--keep-version`. L'agent ne modifie jamais un JSON à la main.
2. Il relance `check-sheet.mjs` sur chaque fiche touchée, jusqu'à zéro erreur. Si la vérification a touché `regles/` ou `fondations/`, il lance aussi `npm ci` puis `npm test` dans le dossier de chaque plugin, car les plugins lisent ces pages. Il committe ensuite ses corrections.
3. Il donne au designer, pour chacun des six contrôles, ce qui est conforme en une ligne, les corrections faites, les choix posés et les écarts connus ajoutés.
4. Si une règle d'usage a changé, il propose de lancer le skill [tester-fiche](../tester-fiche/SKILL.md).
