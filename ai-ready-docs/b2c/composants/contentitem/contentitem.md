# ContentItem 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

Le ContentItem présente une information et son détail, comme un contrat, une personne ou une coordonnée.

## Quand l'utiliser

### À utiliser pour

- Présenter une personne, avec sa photo, son nom et son rôle. Exemple : le conseiller d'un client.
- Présenter une coordonnée ou une information courte, avec une icône. Exemple : une adresse, un numéro de téléphone, des horaires.
- Présenter une information liée à celle du dessus, avec un trait vertical. Exemple : sous le conseiller, le contrat qu'il suit.
- Présenter un réglage avec son Switch, ou une information qu'il est possible de modifier ou de supprimer.

### À ne pas utiliser pour

- Une information qui se clique en entier pour ouvrir un autre contenu : prendre ClickItem.
- Une paire de libellé et de valeur, comme « Montant » et « 45 € » : prendre ContentItemDuo.
- Une entrée de menu : prendre _MenuItem, dans un DropdownMenu.
- Un titre de page ou de section seul, sans personne présentée : prendre Heading.

## Règles selon les propriétés

### type=picture

Quand la personne présentée a une photo. C'est la valeur par défaut.

### type=icon

Pour une coordonnée ou une information courte, avec une icône de la librairie Figma Fondations Canopée.

### type=none

Le ContentItem n'affiche rien à gauche, seulement ses textes. Pour une information qu'aucune photo, icône ou trait n'aide à reconnaître.

### type=stick

Pour une information liée à celle du dessus.

### size=medium

La taille par défaut, pour la plupart des usages.

### size=large

Pour la personne principale d'une page, comme le conseiller d'un client.

### actions=none

La valeur par défaut, pour la plupart des usages.

### actions=buttons

Quand l'information peut se modifier ou se supprimer.

### actions=switch

Quand l'information décrit un réglage que l'utilisateur active ou désactive.

### breakpoint=0

Sur un écran de moins de 1024 px de large. Les textes utilisent la version mobile de leur style de texte.

## Exemples

- Conseiller du client : type=picture, title « Michel Lhote », subtitle « Agent général d'assurance ».
- Contrat rattaché : type=stick, title « Contrat rattaché », subtitle « Assurance Vie, Auto, Habitation ».
- Adresse d'une agence : type=icon, title « 6 place du 14 juillet », subtitle « 28240 Ivry-la-Bataille ».
- Réglage des notifications : type=icon, actions=switch, title « Notifications par e-mail », showSubtitle=false.
- Adresse modifiable : type=icon, actions=buttons, title « 6 place du 14 juillet », showSubtitle=false, avec les Button « Modifier » et « Supprimer ».
- Conseiller en tête de page : type=picture, size=large, title « Michel Lhote », showSubtitle=false.

## Interdits

- size=large avec type=icon, type=stick ou type=none.
- showDescription=true avec type=picture ou type=stick.
- En actions=buttons, autre chose que deux Button tertiary.
- En actions=switch, autre chose qu'un Switch.
- Modifier localement la taille, l'espacement ou les couleurs du ContentItem, dans Figma comme en CSS. Un besoin particulier se traite avec l'équipe design system.

## Contenu

- Un title, obligatoire, sauf en type=icon et en type=none, où un seul des trois textes suffit.
- Un subtitle et une description, en plus du title. Chaque texte s'affiche ou se masque avec sa propriété : showTitle, showSubtitle et showDescription.
- À gauche, selon type, une photo, une icône dans un _LeadingIcon, un trait, ou rien.
- À droite, aucune action, deux Button ou un Switch. Une seule action : Non documenté.

## Rédaction

- Le title dit l'information principale, sans point final. Exemple : « Contrat rattaché ».
- Le subtitle et la description la précisent, en quelques mots. Exemple : « Assurance Vie, Auto, Habitation ».
- La longueur maximale des textes : Non documenté.

## Comportement

- Le ContentItem ne réagit pas au clic. Seuls ses Button et son Switch se cliquent.
- Dans une maquette, le ContentItem se pose en Fill container, car il prend la largeur de son conteneur dans le code.

## Accessibilité

Un élément `<div>`, dont les textes sont des `<span>`. En size=large, le title est un titre HTML, de `<h2>` à `<h4>` selon la structure de la page, car il joue le rôle d'un titre de section.

- Le ContentItem ne reçoit pas le focus. La touche Tab atteint seulement ses Button et son Switch.
- La photo est décorative par défaut, car le nom est écrit à côté. Elle ne prend un texte alternatif que si elle dit plus que le texte.
- L'icône et le trait sont décoratifs.
- Les deux Button se placent dans un conteneur de rôle group, nommé d'après l'information. Exemple : « Actions sur l'adresse ».
- Le Switch prend le title pour nom accessible, relié par `aria-labelledby`.
- Le WCAG demande un contraste de 4,5:1 au moins pour un texte. Sur fond blanc, les textes en color/gray/900 atteignent 19,3:1, ceux en color/gray/700 8,5:1, et ceux en color/gray/600 5,7:1.
- Plusieurs ContentItem l'un sous l'autre, en liste `<ul>` ou non : Non documenté.

## Code

Storybook de ContentItemMono : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-contentitemmono--content-item-mono).

Storybook de ContentItemDuoAction : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/story/components-list-contentitemduoaction--playground).

Code source : [dossier ContentItemMono](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/ContentItemMono) et [dossier ContentItemDuoAction](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/ContentItemDuoAction) sur GitHub.

Détail de l'implémentation : [page ContentItemMono](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/09-content-items.md#contentitemmono) et [page ContentItemDuoAction](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/08-lists.md#contentitemduoaction) du plugin Copilot.

Cette fiche sur GitHub : [contentitem.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/contentitem/contentitem.md).

Import :

```tsx
import { ContentItemMono, ContentItemDuoAction } from "@axa-fr/canopee-react/prospect";
```

L'import du composant charge aussi ses styles. Il n'y a pas de CSS à importer en plus. L'icône est un fichier SVG, importé à part.

Exemple :

```tsx
<ContentItemMono
  type="picture"
  picture="/conseiller.jpg"
  title="Michel Lhote"
  subtitle="Agent général d'assurance"
/>
```

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| ContentItem en actions=none | `ContentItemMono` |
| ContentItem en actions=buttons ou actions=switch | `ContentItemDuoAction`, qui contient un `ContentItemMono` dans `contentItemProps` |
| type | `type`, mêmes valeurs. type=none correspond à `type="icon"` sans `iconProps` |
| size | `size`, pour `type="picture"` |
| title | `title` |
| subtitle | `subtitle`, ou `subtitle1` en `type="icon"` |
| description | `subtitle2`, en `type="icon"` seulement |
| La photo de l'Avatar, exposé dans le panneau | `picture`, l'adresse de l'image |
| L'icône du _LeadingIcon, en type=icon | `iconProps` |
| actions=buttons | `state="edit"` et `buttons` |
| actions=switch | `state="toggle"` et `toggleProps`, les props du `Toggle`, le Switch du code |
| Le texte alternatif de la photo | `basePictureProps.alt`, vide par défaut |
| showTitle, showSubtitle, showDescription | Sans équivalent, un texte omis ne s'affiche pas |
| breakpoint | Sans équivalent. Le code agrandit les textes à partir de 1024 px (`ContentItemMonoApollo.css:47`, `ContentItemMonoCommon.css:56`) |

En `type="picture"`, le code exige `title` et `subtitle`. En `type="stick"`, il exige `title`.

## Noms à ne pas employer

ContentItemMono, ContentItemDuoAction, ContentMonoItem, item de contenu, ligne d'information.

Ces noms désignent ContentItem. Le seul nom à employer est ContentItem, sauf dans le code, où le composant s'appelle `ContentItemMono` en actions=none, et `ContentItemDuoAction` avec des actions.

## Décisions

- **1.0.0 - 26/11/26.** ContentItem réunit les anciens ContentItemMono et ContentItemDuoAction, qui avaient les mêmes propriétés, à part les actions. Les deux anciens composants ont été retirés de la librairie Figma. Seul le DataAgent, sur la page Legacy, garde encore des instances de l'ancien ContentItemMono.
- **1.0.0 - 26/11/26.** ContentItem est un composant, et non plus un template, car d'autres composants doivent pouvoir le contenir, et un composant ne contient pas de template.
- **1.0.0 - 26/11/26.** ContentItemDuo reste un composant à part, car une paire de libellé et de valeur n'a pas les mêmes propriétés.
- **1.0.0 - 26/11/26.** Les actions passent par une variante actions, et non par un slot. La variante empêche d'afficher à la fois des Button et un Switch.
- **1.0.0 - 26/11/26.** En type=icon, l'icône est posée dans un rond de 48 px, comme celle du Dialog en mobile et comme le fond de l'Avatar sans photo. Le rond a la taille de la photo du type picture.
- **1.0.0 - 26/11/26.** En type=stick, le trait garde color/blue/700, la couleur de la marque. C'est une exception à la règle qui réserve ce bleu aux éléments interactifs.
- **1.0.0 - 26/11/26.** Le title est en color/gray/900, car le ContentItem présente un contenu et ne se clique pas.
- **1.0.0 - 26/11/26.** ContentItem n'a pas de propriété _theme, sous réserve de validation par les développeurs de Canopée. Figma garde le rendu du thème prospect.
- **1.0.0 - 30/11/26.** Remplacée en partie le 10/12/26, pour la couleur du rond. En type=icon, l'icône passe en color/gray/900, dans un rond color/azure/050, comme toute icône posée dans un rond de fond. Elle atteint 16,6:1 sur ce fond.
- **1.0.0 - 01/12/26.** En type=icon, le rond et son icône sont un sous-composant, _LeadingIcon, partagé par le Dialog et ContentItem. Il ne se modifie qu'à un seul endroit. Le designer choisit l'icône dans le panneau du _LeadingIcon, exposé dans celui du composant.
- **1.0.0 - 01/12/26.** En size=large, le title prend le style heading/h3 de la librairie Figma Fondations Canopée, en Source Sans Pro Semibold. Avant, il était en Publico Headline Bold, sans style de texte, car aucun style de Fondations n'a cette police à cette taille.
- **1.0.0 - 02/12/26.** type=none retire l'élément de gauche, comme dans ClickItem. Il remplace le booléen showIcon, qui ne servait qu'en type=icon.
- **1.0.0 - 02/12/26.** En size=large, le ContentItem présente la personne principale d'une page, et son title sert de titre de section. Ce title devient donc un titre HTML, de `<h2>` à `<h4>` selon la structure de la page.
- **1.0.0 - 02/12/26.** La photo et le _LeadingIcon existent dans toutes les variantes, masqués selon type, comme dans ClickItem. Une instance garde ainsi l'icône ou la photo choisies quand le designer change de type. Le trait, purement visuel, n'existe qu'en type=stick.
- **1.0.0 - 02/12/26.** En actions=buttons, les deux Button tertiary restent sur tous les écrans, avec leur libellé, car les variantes mobiles ont la place pour leurs libellés.
- **1.0.0 - 10/12/26.** Le subtitle passe en color/gray/700 dans tous les types, pour se distinguer de la description en color/gray/600. Avant, il était en color/gray/600 ou en color/gray/900 selon le type.
- **1.0.0 - 10/12/26.** Le rond de l'icône passe de color/azure/050 à color/gray/050, comme tout rond de décor. L'icône y atteint 17,2:1. Pour la couleur du rond, cette décision remplace celle du 30/11/26.
- **1.0.0 - 10/12/26.** Canopée ne garde que le thème prospect. L'absence de _theme n'a donc plus à être validée avec les développeurs de Canopée.

## Points ouverts

- **Police du titre large dans le code.** En size=large, Figma met le title en heading/h3, en Source Sans Pro Semibold. Le code le met en Publico Headline Light (`ContentItemMonoApollo.css:44`). En attendant : Figma fait foi, et signaler.
- **Nom du Switch dans le code.** Le title n'a pas d'`id` (`ContentItemMonoCore.tsx:42`), et le Switch ne peut donc pas s'y relier. En attendant : `aria-label` sur le `Toggle`, avec le texte du title.
- **Icône dans le code.** Le code affiche l'icône seule, sans rond, et en bleu (`IconCommon.css:24`). En attendant : signaler.
- **Deux composants dans le code.** Le code n'a pas de composant unique ContentItem. En attendant : le tableau des écarts s'applique.
- **Contenus non définis.** La longueur maximale des textes et l'espace entre deux ContentItem ne sont pas définis. En attendant : signaler.
- **Titre large dans le code.** Le code rend le title en `<span>` dans toutes les tailles (`ContentItemMonoCore.tsx:42`), alors qu'en size=large il est un titre de section. En attendant : signaler.
- **Une seule action.** La fiche ne dit pas si un ContentItem peut porter un seul Button. En attendant : signaler.
- **ContentItem en liste.** La fiche ne dit pas si plusieurs ContentItem l'un sous l'autre forment une liste `<ul>`. En attendant : signaler.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
