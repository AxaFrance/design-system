# Table 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

Le Table présente des données en lignes et en colonnes, pour les comparer.

## Quand l'utiliser

### À utiliser pour

- Comparer des éléments de même nature selon plusieurs critères, sur un écran de 1024 px de large ou plus. Exemple : des contrats, avec leur référence, leur échéance, leur montant et leur statut.

### À ne pas utiliser pour

- Un écran de moins de 1024 px de large : prendre TableMobileCard, une carte par ligne du tableau.
- Disposer des contenus en colonnes, sans données à comparer : Non documenté.

## Règles selon les propriétés

### type=text

Un texte, aligné à gauche.

### type=number

Un nombre ou un montant, aligné à droite, pour que les chiffres se lisent en colonne. L'en-tête de la colonne prend placement=right.

### type=children

Un composant posé dans le slot de la cellule, comme un Tag, une Checkbox, un Link ou un Button. Le contenu se centre verticalement dans la cellule, ou se cale en haut en placement=top. Un contenu plus haut que la cellule est coupé : prendre une taille de cellule plus grande.

### size=small

Pour une ligne de texte dans un tableau dense.

### size=medium

La taille par défaut, pour la plupart des usages.

### size=large

Pour un texte avec son texte secondaire, ou pour un champ comme TextInput.

### colorScheme=blue

Le _TableCell prend un fond bleu clair. Pour colorer une ligne, chaque _TableCell de cette ligne passe en colorScheme=blue, dans toutes les _TableColumn. Une ligne sur deux en bleu donne des lignes alternées, qui aident à suivre une ligne dans un tableau large.

### colorScheme=gray

Le _TableHeaderCell prend un fond gris au lieu du bleu. Quand le préférer au bleu : Non documenté.

### placement=top

Le contenu du _TableCell se cale en haut de la cellule au lieu d'être centré, quand les cellules d'une même ligne n'ont pas la même hauteur de contenu.

### showCheckbox=true

Le _TableHeaderCell porte une Checkbox, qui sélectionne toutes les lignes du tableau.

### showSortButton=true

Le _TableHeaderCell porte un bouton de tri, pour une colonne que l'utilisateur peut trier.

### sort=ascending et sort=descending

La colonne est triée, dans l'ordre croissant ou décroissant. L'icône du bouton de tri montre le sens : une flèche vers le haut, ou vers le bas. En sort=none, la colonne n'est pas triée, et l'icône montre les deux sens.

### showHeader=false

Une _TableColumn sans en-tête. Dans quel cas : Non documenté.

### showDivider=false

Le _TableCell ou le _TableHeaderCell perd le trait posé sous la cellule. La dernière ligne garde son trait : le Table n'a pas de bord, et ce trait le ferme.

### showLabel=false

Le _TableHeaderCell n'affiche pas son libellé. Ce réglage sert seulement pour une colonne de Checkbox, où l'en-tête porte la Checkbox (showCheckbox=true) sans texte. Cette Checkbox sélectionne toutes les lignes, et son nom vient d'un `aria-label`, « Tout sélectionner ».

## Exemples

- Liste de contrats : quatre _TableColumn. « Référence » et « Client » en type=text, « Montant » en type=number avec un en-tête en placement=right, et « Statut » en type=children avec un Tag.
- Tableau aux lignes alternées : les _TableCell de la deuxième ligne, puis d'une ligne sur deux, en colorScheme=blue.
- Tableau triable : showSortButton=true sur l'en-tête des colonnes que l'utilisateur peut trier.

## Interdits

- Autre chose qu'une _TableColumn dans le slot de Table, ou qu'un _TableCell dans le slot d'une _TableColumn.
- Un texte posé directement dans le slot d'un _TableCell : prendre type=text ou type=number.
- showDescription=true sur un _TableCell en size=small ou size=medium, car le texte secondaire n'y tient pas.
- Des cellules de size différentes sur une même ligne, car les lignes se décaleraient d'une colonne à l'autre.
- Des colorScheme différents sur une même ligne.
- showHeader=false sur une partie seulement des _TableColumn d'un Table, car les lignes ne s'aligneraient plus.
- Modifier localement la taille, l'espacement ou les couleurs du Table, dans Figma comme en CSS. Un besoin particulier se traite avec l'équipe design system.

## Contenu

- Le Table reçoit dans son slot items des _TableColumn ([_tablecolumn.json](_tablecolumn.json)), placées côte à côte.
- Une _TableColumn porte un _TableHeaderCell ([_tableheadercell.json](_tableheadercell.json)), masquable avec showHeader. Elle reçoit dans son slot items un _TableCell ([_tablecell.json](_tablecell.json)) par ligne.
- Un _TableHeaderCell porte un libellé, et en option une Checkbox et un bouton de tri.
- Un _TableCell porte, selon son type, un texte, un nombre ou un composant. Le texte peut avoir un texte secondaire, affiché par showDescription.
- Le _TableHeaderCell prend la même size que les _TableCell de sa colonne, pour que la hauteur de l'en-tête suive celle des lignes.
- La largeur des colonnes : Non documenté.
- Le nombre maximal de colonnes et de lignes : Non documenté.

## Rédaction

- Le libellé d'un en-tête nomme la donnée de sa colonne, en un ou deux mots, sans verbe. Exemple : « Échéance ».
- Le format des nombres, des montants et des dates : Non documenté.
- Ce qu'affiche une cellule sans donnée : Non documenté.

## Comportement

- Le Table prend toute la largeur de son conteneur.
- Le Table ne se change pas seul en cartes. Sous 1024 px de large, la page affiche des TableMobileCard à sa place.
- Un clic sur le bouton de tri d'un en-tête demande le tri des lignes selon cette colonne. Le sens du tri se montre par sort, sur l'en-tête de la colonne triée. Un second clic inverse le sens : Non documenté.
- Ce qu'affiche le Table sans aucune ligne, ou pendant le chargement des données : Non documenté.
- Quand le tableau dépasse la largeur de l'écran : Non documenté.

## Accessibilité

Un élément `<table>` natif, avec `<thead>`, `<tbody>`, `<tr>`, `<th>` et `<td>`. Chaque en-tête de colonne est un `<th>` qui porte `scope="col"`.

- Le tableau a un nom accessible, avec `aria-label` ou un élément `<caption>`. Exemple : `aria-label="Historique des contrats"`.
- Le lecteur d'écran annonce chaque cellule avec l'en-tête de sa colonne.
- Le bouton de tri a un nom accessible, qui nomme la colonne. L'en-tête d'une colonne triée porte `aria-sort`, avec `ascending` ou `descending`.
- La Checkbox de l'en-tête a pour nom « Tout sélectionner », passé par `aria-label`.
- Le WCAG demande un contraste de 4,5:1 au moins pour un texte. Le texte d'une cellule atteint 19,3:1 sur fond blanc et 15,6:1 sur fond bleu. Le texte secondaire atteint 5,7:1 sur fond blanc et 4,6:1 sur fond bleu. Le libellé d'un en-tête atteint 15,6:1 sur fond bleu et 17,2:1 sur fond gris.

Référence : [ARIA Authoring Practices Guide, Table Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/table/).

## Code

Storybook : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-table--table).

Code source : [dossier Table sur GitHub](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/Table).

Détail de l'implémentation : [page Table du plugin Copilot](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/14-data-display.md#table).

Cette fiche sur GitHub : [table.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/table/table.md).

Import :

```tsx
import { Table, Tag } from "@axa-fr/canopee-react/prospect";
```

L'import du composant charge aussi ses styles. Il n'y a pas de CSS à importer en plus.

Exemple :

```tsx
<Table aria-label="Historique des contrats">
  <Table.THead>
    <Table.Tr>
      <Table.Th scope="col">Référence</Table.Th>
      <Table.Th scope="col">Statut</Table.Th>
      <Table.Th scope="col" position="right">
        Montant
      </Table.Th>
    </Table.Tr>
  </Table.THead>
  <Table.TBody variant="alternate">
    <Table.Tr size="M">
      <Table.Td>REF-001</Table.Td>
      <Table.Td>
        <Tag variant="success">Validé</Tag>
      </Table.Td>
      <Table.Td position="right">220,00 €</Table.Td>
    </Table.Tr>
  </Table.TBody>
</Table>
```

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| Table | `Table` |
| _TableColumn | Sans équivalent, le code construit le tableau par lignes, avec `Table.Tr` |
| _TableHeaderCell | `Table.Th`, dans `Table.THead` |
| _TableCell | `Table.Td`, dans `Table.TBody` |
| value de _TableCell | `children` de `Table.Td` |
| description de _TableCell, affichée par showDescription | Sans équivalent |
| showHeader=false | Sans équivalent |
| showDivider de _TableCell et de _TableHeaderCell | Sans équivalent, le code trace un trait sous chaque `Table.Tr` (`TableCommon.css:103`) |
| showLabel=false de _TableHeaderCell | `Table.Th` sans `children`, avec `onCheck` (`Th.tsx:33`) |
| colorScheme de _TableHeaderCell | `variant` de `Table.THead` |
| colorScheme de _TableCell | `variant` de `Table.TBody`, pour tout le corps, ou de `Table.Td`, pour une cellule |
| Une ligne sur deux en colorScheme=blue | `variant="alternate"` de `Table.TBody` |
| size=small, size=medium et size=large | `size="S"`, `size="M"` et `size="L"` de `Table.Tr` |
| placement de _TableCell | `verticalAlign` de `Table.Td`, `middle` pour center |
| placement de _TableHeaderCell | `position` de `Table.Th` |
| type=number | `position="right"` de `Table.Td` |
| showCheckbox | `onCheck` de `Table.Th` |
| showSortButton | `onSort` de `Table.Th` |
| sort | Sans équivalent, le code n'affiche que l'icône des deux sens, voir les points ouverts |

`Table.THead` vaut `blue` par défaut, `Table.TBody` vaut `white`, et `Table.Tr` vaut `S`, alors que Figma prend size=medium par défaut. `size` de `Table.Tr` ne change que la hauteur des `Table.Td` (`TableCommon.css:102`). `onSort` ne reçoit aucun argument et ne trie rien : la page trie ses données et garde l'ordre en cours. Le composant ne pose pas `scope="col"`, et le développeur le passe à chaque `Table.Th`. Sans équivalent dans Figma : `position="center"` de `Table.Th` et `Table.Td`, `checkboxPosition` de `Table.Th`, et `size` de `Table.Td`.

## Noms à ne pas employer

Tableau, grille, data table, datatable, DataGrid.

Ces noms désignent Table. Le seul nom à employer est Table.

## Décisions

- **1.0.0 - 25/11/26.** Dans Figma, le Table se construit par colonnes, avec des _TableColumn placées côte à côte dans son slot. Seule une construction par colonnes garde la même largeur à toutes les cellules d'une colonne. Le code construit le tableau par lignes, ce que décrit le tableau des écarts.
- **1.0.0 - 25/11/26.** Les lignes d'une _TableColumn passent par un slot, à la place de l'ancienne propriété qui fixait leur nombre de 1 à 15. Le colorScheme passe sur chaque _TableCell, et les lignes alternées se règlent ligne par ligne.
- **1.0.0 - 25/11/26.** Les deux anciens composants de cellule, l'un pour la hauteur et la couleur, l'autre pour le contenu, sont fusionnés en un seul _TableCell, comme `Table.Td` dans le code.
- **1.0.0 - 25/11/26.** Un _TableCell n'a plus que trois types : text, number et children. Les 17 anciens types de contenu, du Tag au Select, passent par le slot de type=children.
- **1.0.0 - 25/11/26.** Le _TableCell porte ses propres textes, au lieu du template ContentItemMono, car un composant ne contient pas de template. Le texte et le nombre sont en body/2/semibold, à 16 px en semibold comme dans le code. Les cellules n'ont plus d'icône, comme `Table.Td`.
- **1.0.0 - 25/11/26.** Les cellules ont trois hauteurs, 40, 56 et 80 px, comme l'en-tête et le code. Les hauteurs de 120 et 160 px, qui ne servaient pas, disparaissent. size=medium est la valeur par défaut, la plus utilisée dans la librairie Figma.
- **1.0.0 - 25/11/26.** _TableHeaderCell et _TableCell restent deux composants, comme `Table.Th` et `Table.Td`, car leurs propriétés diffèrent. Par défaut, l'en-tête n'affiche que son libellé. Son bouton de tri est un Button tertiary à icône seule, avec l'icône icon/unfold-more de Fondations.
- **1.0.0 - 25/11/26.** Remplacée le 10/12/26. Les parties du Table n'ont pas de propriété _theme, sous réserve de validation par les développeurs de Canopée. Dans le code, seul le fond bleu de l'en-tête change entre les thèmes. Les composants posés dans les cellules gardent leur propre _theme.
- **1.0.0 - 25/11/26.** Sur un écran de moins de 1024 px de large, le Table laisse la place à TableMobileCard, un composant à part, comme dans le code. Dans Figma, une variante de breakpoint garderait les colonnes du Table, sans pouvoir les changer en cartes.
- **1.0.0 - 01/12/26.** Dans un _TableCell, la donnée passe toujours par value, en type=text comme en type=number. La propriété label disparaît, car dans TableMobileCard label désigne le nom de la colonne, et non la donnée.
- **1.0.0 - 01/12/26.** placement règle le calage vertical d'un _TableCell et le calage horizontal d'un _TableHeaderCell. La règle des propriétés donne à placement les deux axes.
- **1.0.0 - 01/12/26.** Le _TableHeaderCell a une variante sort, none, ascending ou descending, comme le prévoit la règle des propriétés. L'icône du bouton de tri suit le sens : icon/unfold-more, icon/keyboard-arrow-up ou icon/keyboard-arrow-down.
- **1.0.0 - 02/12/26.** Dans un _TableCell, la donnée s'affiche dans un seul calque de texte, value, aligné à gauche en type=text et à droite en type=number.
- **1.0.0 - 02/12/26.** Le slot du Table et celui de _TableColumn s'appellent items, comme tout slot d'éléments répétés. Le code passe ses lignes par `children`.
- **1.0.0 - 02/12/26.** La Checkbox d'un en-tête de tableau sélectionne toutes les lignes. Elle n'a pas de libellé visible, et son nom vient d'un `aria-label`, « Tout sélectionner ». C'est une exception : d'habitude, un élément sans libellé visible prend le nom d'un autre texte visible, avec `aria-labelledby`.
- **1.0.0 - 02/12/26.** Dans _TableCell, la valeur de base de colorScheme s'appelle default, et non plus white, et blue colore la cellule. Dans _TableHeaderCell, l'en-tête bleu s'appelle default, et non plus blue, et gray donne l'en-tête gris.
- **1.0.0 - 02/12/26.** Les colonnes du Table et les cellules d'une _TableColumn s'appellent item, et non plus column et cell, comme tout élément répété.
- **1.0.0 - 10/12/26.** Le texte de _TableHeaderCell passe en title/2/semibold. En title/1, qui mesure maintenant 20 px en desktop, le texte de l'en-tête aurait été 4 px plus grand que celui des cellules. En title/2, il n'est que 2 px plus grand, comme avant, et prend le même niveau que dans le B2B.
- **1.0.0 - 10/12/26.** Canopée ne garde que le thème prospect. L'absence de _theme n'a donc plus à être validée avec les développeurs de Canopée, et les composants posés dans les cellules n'en ont plus non plus. Pour le _theme, cette décision remplace celle du 25/11/26.
- **1.0.0 - 11/12/26.** La dernière ligne du Table garde son trait, car le Table n'a pas de bord : ce trait ferme le tableau. La TableMobileCard, qui a une bordure, masque le sien.
- **1.0.0 - 15/12/26.** En type=children, le slot du _TableCell prend la hauteur disponible dans la cellule et ne coupe plus son contenu : seule la cellule coupe ce qui la dépasse. Il gardait la hauteur d'un slot vide, 100 px : il débordait de la cellule, et la cellule coupait le contenu. La cellule garde sa hauteur fixe, pour que les lignes restent alignées d'une colonne à l'autre.

## Points ouverts

- **Libellé de l'en-tête.** Le code met le libellé en bleu sur l'en-tête bleu (`TableCommon.css:129`), alors que Figma le met en color/gray/900. En attendant : signaler.
- **Trait entre les lignes.** Le code trace les lignes en `--blue-200` (`TableCommon.css:103`), alors que Figma prend le Divider, en color/gray/200. En attendant : signaler.
- **Tri.** Le bouton de tri du code n'a pas de nom accessible (`Th.tsx:36`), et son icône ne montre pas l'ordre du tri. Le composant ne pose pas `aria-sort`, mais `Table.Th` le transmet à son `<th>` (`Th.tsx:31`). L'ordre du tri n'est pas défini. En attendant : passer `aria-sort` à l'en-tête de la colonne triée, et signaler le reste.
- **Checkbox de l'en-tête dans le code.** Le code la pose sans nom accessible, et la page ne peut ni la cocher ni la mettre en état intermédiaire (`Th.tsx:33`). L'état en partie coché, quand certaines lignes seulement sont cochées, n'existe pas non plus dans Figma. En attendant : signaler.
- **Usages non définis.** Une mise en page en colonnes sans données à comparer, l'en-tête gris plutôt que bleu, et une colonne sans en-tête n'ont pas de règle. En attendant : signaler.
- **Largeur des colonnes.** Aucune règle ne dit comment fixer la largeur des _TableColumn dans un Table. En attendant : signaler.
- **Contenus non définis.** Le nombre maximal de colonnes et de lignes, le format des nombres, des montants et des dates, et le contenu d'une cellule sans donnée ne sont pas définis. En attendant : signaler.
- **États du tableau.** Le rendu d'un tableau sans ligne, ou pendant le chargement des données, n'est pas défini. En attendant : signaler.
- **Tableau plus large que l'écran.** Le défilement horizontal, ou l'adaptation des colonnes, n'est pas défini. En attendant : signaler.
- **Largeur de bascule.** La page d'exemple de Storybook passe aux TableMobileCard à 667 px de large ou moins (`Table.tsx:241`), et non sous 1024 px. En attendant : 1024 px.
- **Plugin Copilot.** Sa page Table nomme `colorVariant` et `sizeVariant` des propriétés que le code appelle `variant` et `size`. En attendant : la fiche fait foi.
- **Sens du tri dans le code.** Le bouton de tri du code n'affiche que l'icône des deux sens (`Th.tsx:2`), quel que soit le tri. En attendant : signaler.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
