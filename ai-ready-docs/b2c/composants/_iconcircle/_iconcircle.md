# _IconCircle 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

Le _IconCircle pose une icône dans un rond de couleur, en tête d'un composant.

## Quand l'utiliser

### À utiliser pour

- Construire l'icône d'en-tête d'une Modal.
- Construire l'icône d'un ContentItem de type icon.
- Construire l'icône d'un ClickItem de type icon.

### À ne pas utiliser pour

- Une personne, avec sa photo ou sa silhouette : prendre Avatar.
- Une icône qui déclenche une action : prendre IconButton.
- Une icône seule, sans rond, à côté d'un texte : poser l'icône de la librairie Figma Fondations Canopée.

## Règles selon les propriétés

### size=medium

La taille par défaut, avec un rond de 48 px. Exemple : le ContentItem, le ClickItem, et la Modal en mobile.

### size=large

Un rond de 56 px, pour l'en-tête de la Modal en desktop.

## Exemples

- Adresse d'une agence dans un ContentItem : size=medium, avec une icône de lieu de la librairie Figma Fondations Canopée.
- En-tête d'une Modal en desktop : size=large, icon icon/account-balance.

## Interdits

- Poser le _IconCircle seul dans une maquette : il ne sert qu'à construire la Modal, le ContentItem et le ClickItem.
- Une icône prise ailleurs que dans la librairie Figma Fondations Canopée.
- Modifier localement la taille ou les couleurs du rond ou de l'icône, dans Figma comme en CSS. Seule exception, dans un ClickItem désactivé, l'icône passe en color/gray/400 et le rond garde color/azure/050. Un autre besoin se traite avec l'équipe design system.

## Contenu

- Une icône, obligatoire, de la librairie Figma Fondations Canopée.

## Rédaction

Aucun.

## Comportement

- Le _IconCircle ne réagit pas au clic : c'est un décor.

## Accessibilité

Un élément décoratif, masqué aux lecteurs d'écran avec `aria-hidden="true"`. Le texte du composant qui le contient porte le sens.

- Le WCAG demande un contraste de 3:1 au moins pour une icône qui porte un sens. Ici, l'icône atteint 16,6:1 sur son rond.

## Code

Le code de Canopée n'a pas de composant _IconCircle : la Modal, le ContentItem et le ClickItem affichent l'icône seule, sans rond (`IconCommon.css:24`).

Cette fiche sur GitHub : [_iconcircle.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/_iconcircle/_iconcircle.md).

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| _IconCircle | Sans équivalent, l'icône s'affiche sans rond |
| icon | `iconProps` dans ContentItemMono, `icon` dans ClickItem, `headingProps.icon` dans Modal |

## Noms à ne pas employer

Icon, icône ronde, pastille, IconBadge.

Ces noms désignent _IconCircle. Le seul nom à employer est _IconCircle.

## Décisions

- **1.0.0 - 01/12/26.** Le _IconCircle est un sous-composant partagé par la Modal et le ContentItem, pour que le rond ne se modifie qu'à un seul endroit. Avant, chacun construisait son rond à la main.
- **1.0.0 - 01/12/26.** Le rond est en color/azure/050 et l'icône en color/gray/900, comme toute icône posée dans un rond de fond.
- **1.0.0 - 01/12/26.** Deux tailles seulement, medium et large, celles dont la Modal et le ContentItem ont besoin.
- **1.0.0 - 02/12/26.** Le ClickItem pose aussi un _IconCircle pour son icône, comme le ContentItem.

## Points ouverts

- **Rond dans le code.** Le code affiche l'icône sans rond, et en bleu (`IconCommon.css:24`). En attendant : signaler.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
