# Heading 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

Le Heading titre une page ou une section, pour que l'utilisateur sache où il se trouve et ce qu'il va y lire.

## Quand l'utiliser

### À utiliser pour

- Titrer une page, en level=1.
- Titrer une section ou une sous-section d'une page, du level=2 au level=4.
- Situer une page dans un parcours, avec un Tag au-dessus du titre, qui nomme le parcours.

### À ne pas utiliser pour

- Le titre d'un Dialog ou d'un Stepper : ces composants contiennent déjà un Heading, à régler dans leur panneau.
- Le titre d'un bloc de contenu (ContentItem), d'une ligne de liste (ClickItem) ou d'un message (Alert) : prendre le titre de ce composant.
- Mettre un texte en valeur sans qu'il titre une partie de la page : prendre un style de texte de Fondations.

## Règles selon les propriétés

### level=1

Le titre de la page.

### level=2

Le titre d'une section de la page.

### level=3

Le titre d'une sous-section, sous un level=2.

### level=4

Le titre d'une partie d'une sous-section, sous un level=3.

### iconPlacement=top

L'icône se place au-dessus du titre, et non à sa gauche. Quand choisir ce placement : Non documenté.

### breakpoint=0

Sur un écran de moins de 1024 px de large. Le titre, les textes et l'icône prennent leur taille mobile.

## Exemples

- Page d'un parcours de devis : level=1, showTag=true avec le Tag « Assurance habitation », title « Votre logement », subtitle « Quelques questions pour établir votre devis. »
- Section d'une page de contrat : level=2, title « Vos garanties », showIcon=false, showSubtitle=false.
- Sous-section : level=3, title « Responsabilité civile », showIcon=false, subtitle « Les dommages causés à un tiers. »

## Interdits

- Deux Heading en level=1 sur une même page.
- Un niveau sauté : un level=3 directement sous un level=1, sans level=2 entre les deux.
- Modifier localement la taille, l'espacement ou les couleurs du Heading, dans Figma comme en CSS. Un besoin particulier se traite avec l'équipe design system.

## Contenu

- Un titre, obligatoire.
- Un Tag au-dessus du titre, facultatif, affiché par showTag, seulement en level=1 et level=2.
- Un sous-titre, facultatif, affiché par showSubtitle.
- Une description, facultative, affichée par showDescription, seulement en level=1.
- Une icône, facultative, affichée par showIcon : un _LeadingIcon de type circle, dont la taille suit le niveau et l'écran. Le designer choisit l'icône dans le panneau des propriétés du Heading.

## Rédaction

- Le titre dit ce que contient la page ou la section, en quelques mots, sans point final. Exemple : « Vos garanties ».
- Le sous-titre précise le titre en une phrase courte.
- Ce qui distingue la description du sous-titre : Non documenté.
- Le Tag nomme le parcours ou la rubrique en quelques mots. Exemple : « Assurance habitation ».

## Comportement

- Le Heading ne réagit ni au clic ni au clavier.
- Dans une maquette, le Heading se pose en Fill container, car il prend la largeur de son conteneur dans le code.

## Accessibilité

Un élément `<div>`, qui contient un `<hgroup>` (`HeadingCommon.tsx:44`, `HeadingWithSubheadings.tsx:17`). Le titre y est un titre HTML, de `<h1>` à `<h4>` selon level. Le sous-titre et la description sont des `<p>`.

- Les lecteurs d'écran listent les titres de la page, et permettent de passer de l'un à l'autre.
- Le Tag est lu avant le titre, car il le précède dans la page.
- L'icône est décorative et n'est pas annoncée.
- Le WCAG demande un contraste de 4,5:1 au moins pour un texte.
- Sur fond blanc, le titre atteint 19,3:1.
- Le sous-titre et la description atteignent 5,7:1 sur fond blanc.

## Code

Storybook : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-heading--playground).

Code source : [dossier Heading sur GitHub](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/Heading).

Détail de l'implémentation : [page Heading du plugin Copilot](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/15-visuals.md#heading).

Cette fiche sur GitHub : [heading.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/heading/heading.md).

Import :

```tsx
import { Heading } from "@axa-fr/canopee-react/prospect";
```

L'import du composant charge aussi ses styles. Il n'y a pas de CSS à importer en plus.

Exemple :

```tsx
import home from "@material-symbols/svg-400/rounded/home.svg";

<Heading
  level={1}
  tag="Assurance habitation"
  icon={home}
  firstSubtitle="Quelques questions pour établir votre devis."
>
  Votre logement
</Heading>
```

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| title | `children` |
| subtitle | `firstSubtitle` |
| description | `secondSubtitle` |
| showTag et le texte du Tag | `tag`, avec `tagProps` pour régler le Tag |
| showIcon et l'icône | `icon`, qui reçoit l'adresse du fichier SVG, avec `iconProps` pour régler l'icône |
| iconPlacement | `iconPosition` : `start` pour iconPlacement=left, `top` pour iconPlacement=top |
| showSubtitle, showDescription | Sans équivalent : pour masquer le texte, le développeur ne passe pas `firstSubtitle` ou `secondSubtitle` |
| breakpoint | Sans équivalent. Une media query passe le titre et les sous-titres en taille desktop à partir de 1024 px (`HeadingApollo.css:45`), et l'icône passe en taille desktop au-delà de 667 px (`HeadingCommon.tsx:42`) |

Le code n'affiche le Tag qu'en level=1 et level=2 (`HeadingCommon.tsx:52`), et la description qu'en level=1 (`HeadingWithSubheadings.tsx:22`), comme Figma. Il choisit seul la taille de l'icône selon le niveau et l'écran (`types.ts:6`).

## Noms à ne pas employer

PageTitle.

Ces noms désignent Heading. Le seul nom à employer est Heading.

## Décisions

- **1.0.0 - 15/12/26.** Le Heading devient un composant du design system, rangé dans la page Content de Figma. Il n'était qu'un bloc des templates, alors que le code l'exporte comme un composant (`prospect.ts:98`).
- **1.0.0 - 15/12/26.** Le Heading n'a pas de propriété _theme : Canopée ne garde que le thème prospect.
- **1.0.0 - 15/12/26.** Le titre est en color/gray/900 à tous les niveaux, comme le prévoient les principes d'interaction. Seuls les titres en heading/h2 du site vitrine axa.fr restent bleus. Le titre du Heading était en color/blue/700 du level=1 au level=3.
- **1.0.0 - 15/12/26.** Le level=1 est en Publico Headline Light, et le level=2 en Publico Headline Bold. Les graisses étaient inversées. Le changement vient des styles heading/h1 et heading/h2 de Fondations.
- **1.0.0 - 15/12/26.** L'icône passe par un _LeadingIcon de type circle, avec un rond color/gray/050, comme dans le Dialog et le ContentItem. Ses tailles reprennent celles du code (`types.ts:6`), du rond de 64 px en level=1 desktop au rond de 32 px en level=4 mobile.
- **1.0.0 - 15/12/26.** Le Tag n'existe qu'en level=1 et level=2, et la description qu'en level=1, comme dans le code.
- **1.0.0 - 15/12/26.** Les textes par défaut sont « Title », « Subtitle » et « Description », le nom de leur propriété, comme dans tout composant.

## Points ouverts

- **Couleur du titre dans le code.** Le code met le titre en bleu du level=1 au level=3 (`HeadingApollo.css:11`). En attendant : signaler.
- **Polices et graisses dans le code.** Le code met le level=1 en graisse 700, soit Bold, et le level=2 en graisse 300, soit Light (`HeadingApollo.css:14`, `HeadingApollo.css:22`), à l'inverse de Figma. Il écrit aussi le level=2 en Publico, et non en Publico Headline (`HeadingApollo.css:23`). En attendant : signaler.
- **Icône dans le code.** Le code pose l'icône en bleu dans un rond bleu clair (`HeadingCommon.tsx:62`), alors que Figma prend un rond gris et une icône color/gray/900. En attendant : signaler.
- **Couleur du sous-titre dans le code.** Le code met le sous-titre et la description en `--gray-1000` (`HeadingApollo.css:7`), alors que Figma les met en color/gray/600. En attendant : signaler.
- **Sous-titre ou description.** Rien ne dit quel texte va dans le sous-titre, et lequel dans la description. En attendant : signaler.
- **Seuil de l'icône dans le code.** Entre 668 et 1023 px de large, le code affiche l'icône en taille desktop (`HeadingCommon.tsx:42`), alors que Figma l'affiche en taille mobile sous 1024 px. En attendant : signaler.
- **Icône au-dessus du titre.** Rien ne dit quand placer l'icône au-dessus du titre plutôt qu'à sa gauche. En attendant : signaler.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
