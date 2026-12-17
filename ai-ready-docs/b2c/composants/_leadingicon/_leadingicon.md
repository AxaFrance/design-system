# _LeadingIcon 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

Le _LeadingIcon pose une icône, seule ou dans un rond, en tête d'un composant. Son rendu se règle avec type : circle par défaut, ou icon.

## Quand l'utiliser

### À utiliser pour

- Construire l'icône d'un Heading, y compris dans l'en-tête d'un Dialog.
- Construire l'icône d'un ContentItem de type icon.
- Construire l'icône d'un ClickItem de type icon.

### À ne pas utiliser pour

- Une personne, avec sa photo ou sa silhouette : prendre Avatar.
- Une icône qui déclenche une action : prendre Button à icône seule.
- Une icône seule à côté d'un texte, hors du Heading, du ContentItem et du ClickItem : poser l'icône de la librairie Figma Fondations Canopée.
- Un pictogramme : poser un pictogramme de la librairie Figma Fondations Canopée.

## Règles selon les propriétés

### type=circle

L'icône est posée dans un rond color/gray/050. C'est le rendu du ClickItem, du ContentItem, du Dialog et du Heading.

### type=icon

L'icône est seule, sans rond, en color/gray/800, comme toute icône qui ne se clique pas. Aucun composant de la librairie ne l'utilise pour l'instant.

### size=x-small

Une icône de 16 px, dans un rond de 32 px en type=circle. Exemple : le Heading de niveau 4 en mobile.

### size=small

Une icône de 24 px, dans un rond de 40 px en type=circle. Exemple : le Heading de niveau 3 ou 4 en desktop, et de niveau 1 à 3 en mobile, comme dans l'en-tête du Dialog.

### size=medium

La taille par défaut : une icône de 24 px, dans un rond de 48 px en type=circle. Exemple : le ContentItem et le ClickItem.

### size=large

Une icône de 32 px, dans un rond de 56 px en type=circle. Exemple : l'en-tête du Dialog en desktop, et le Heading de niveau 2 en desktop.

### size=x-large

Une icône de 40 px, dans un rond de 64 px en type=circle. Exemple : le Heading de niveau 1 en desktop.

### colorScheme=blue

L'icône passe en color/blue/700. Ce jeu de couleurs ne sert que dans un composant cliquable en entier. Aucun composant ne l'utilise pour l'instant : le ClickItem garde colorScheme=default.

## Exemples

- Adresse d'une agence dans un ContentItem : size=medium, avec une icône de lieu de la librairie Figma Fondations Canopée.
- En-tête d'un Dialog en desktop : size=large, icon icon/account-balance.

## Interdits

- Poser le _LeadingIcon seul dans une maquette : il ne sert qu'à construire le Heading, le ContentItem et le ClickItem.
- colorScheme=blue dans un composant qui ne se clique pas en entier, comme le ContentItem ou le Dialog.
- Une icône prise ailleurs que dans la librairie Figma Fondations Canopée.
- Modifier localement la taille ou les couleurs du rond ou de l'icône, dans Figma comme en CSS. Seule exception, dans un ClickItem désactivé, l'icône passe en color/gray/400 et le rond garde color/gray/050. Un autre besoin se traite avec l'équipe design system.

## Contenu

- Une icône, obligatoire, de la librairie Figma Fondations Canopée.

## Rédaction

Aucun.

## Comportement

- Le _LeadingIcon ne réagit pas au clic : c'est un décor.

## Accessibilité

Un élément décoratif, masqué aux lecteurs d'écran avec `aria-hidden="true"`. Le texte du composant qui le contient porte le sens.

- Le WCAG n'impose pas de contraste à une icône décorative. L'icône atteint quand même 17,2:1 sur son rond, et 12,6:1 seule sur fond blanc. En colorScheme=blue, elle atteint 13,4:1 sur son rond, et 15:1 seule sur fond blanc.

## Code

Le code de Canopée n'a pas de composant _LeadingIcon : le ContentItem et le ClickItem affichent l'icône seule, sans rond, avec le composant `Icon` (`IconCommon.css:24`). Le Heading, y compris dans le Dialog, la pose dans un rond bleu clair (`HeadingCommon.tsx:62`).

Cette fiche sur GitHub : [_leadingicon.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/_leadingicon/_leadingicon.md).

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| _LeadingIcon | Sans équivalent |
| type=circle | Sans équivalent, l'icône s'affiche sans rond |
| type=icon | L'icône seule, le rendu actuel du code |
| icon | `iconProps` dans ContentItemMono, `icon` dans ClickItem, `headingProps.icon` dans Modal |

## Noms à ne pas employer

_IconCircle, icône ronde, IconBadge.

Ces noms désignent _LeadingIcon. Le seul nom à employer est _LeadingIcon.

## Décisions

- **1.0.0 - 01/12/26.** Le _LeadingIcon, alors nommé _IconCircle, est un sous-composant partagé par le Dialog et le ContentItem, pour que le rond ne se modifie qu'à un seul endroit. Avant, chacun construisait son rond à la main.
- **1.0.0 - 01/12/26.** Remplacée en partie le 10/12/26, pour la couleur du rond. Le rond est en color/azure/050 et l'icône en color/gray/900, comme toute icône posée dans un rond de fond.
- **1.0.0 - 01/12/26.** Remplacée le 15/12/26. Deux tailles seulement, medium et large, celles dont le Dialog et le ContentItem ont besoin.
- **1.0.0 - 02/12/26.** Le ClickItem pose aussi un _LeadingIcon pour son icône, comme le ContentItem.
- **1.0.0 - 10/12/26.** Le rond passe de color/azure/050 à color/gray/050, la couleur de tout rond de décor. Dans le ClickItem, il ne ressemble plus au rond bleuté de la flèche, qui se clique. Pour la couleur du rond, cette décision remplace celle du 01/12/26.
- **1.0.0 - 10/12/26.** Le _IconCircle devient le _LeadingIcon, car il peut maintenant s'afficher sans rond. Il gagne type, circle ou icon, et colorScheme, default ou blue, pour que le designer choisisse le rendu de l'icône. Le _LeadingIcon n'accepte pas de pictogramme : quand un designer remplace l'icône par un pictogramme, Figma ne lui applique ni la taille ni la couleur du _LeadingIcon.
- **1.0.0 - 15/12/26.** En type=icon, le cadre n'a plus d'arrondi. Sans fond ni bordure, l'arrondi repris du type=circle n'avait aucun effet, et laissait croire à un rond dans le code.
- **1.0.0 - 15/12/26.** Le _LeadingIcon gagne trois tailles, x-small, small et x-large, pour l'icône du Heading, qui change de taille selon son niveau et l'écran, comme dans le code (`types.ts:6`). Les ronds mesurent 32, 40 et 64 px, avec une icône de 16, 24 et 40 px. medium reste la taille par défaut. Cette décision remplace celle du 01/12/26 sur les tailles.

## Points ouverts

- **Rond dans le code.** Le code affiche l'icône en bleu : sans rond dans le ContentItem et le ClickItem (`IconCommon.css:24`), et dans un rond bleu clair dans le Heading (`HeadingCommon.tsx:62`). En attendant : signaler.
- **Pictogramme.** Le ClickItem, le ContentItem et le Dialog ne peuvent pas afficher un pictogramme à la place de l'icône. En attendant : signaler.
- **Icône sans rond.** Aucun composant ne pose le _LeadingIcon en type=icon, et rien ne dit quand le faire. En attendant : signaler.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
