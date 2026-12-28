# FormLayout 1.0.0

Version des design tokens : Non documenté.

## Description
Template de page. La page de parcours présente un formulaire à renseigner dans une étape du parcours.

## Quand l'utiliser

### À utiliser pour
Présenter un formulaire dans une étape de parcours, par exemple un devis ou une souscription.

### À ne pas utiliser pour
Présenter le résultat d'un parcours terminé ou interrompu : prendre ExitLayout.

## Règles selon les propriétés
Non documenté.

## Exemples
- Étape d'un devis : formulaire portant sur le conjoint, avec un indicateur de progression, une information et des actions « Précédent » et « Suivant ».

## Interdits
Non documenté.

## Composition
La page suit cet ordre. Le regroupement des éléments en sections reste à préciser.

| Élément | Présence | Nombre maximal |
|---|---|---|
| Header, en haut de page | Requis | 1 |
| Button de retour, dans certains cas Client | Facultatif | 1 |
| Stepper | Requis | 1 |
| Bloc de contenu composé de composants de formulaire | Requis | 1 |
| Alert d'information | facultatif | Pas de limite |
| Button d'action | Requis, de 1 à 3 | 3 |
| Footer | Requis | 1 |

Le Stepper présente de 2 à 8 étapes. Son titre peut être de niveau H1 ou H2.

## Rédaction
Non documenté.

## Comportement
Dans certains parcours Client, un Button de retour hierarchy=tertiary, avec une flèche, est placé au-dessus du Stepper, ferré à gauche de la grille.

La maquette montre un formulaire en colonne sur mobile et sur desktop. Les actions « Précédent » et « Suivant » sont sur une même ligne dans les deux configurations : « Précédent » utilise la hiérarchie secondary et « Suivant » la hiérarchie primary.

En mobile, la page a une hauteur minimale de 812 px et les éléments occupent toute la largeur disponible. Les Button d'action sous le contenu remplissent ensemble la largeur disponible, sans épouser leur contenu. Ils sont placés en bas de l'écran, à 48 px au-dessus du Footer, sans recouvrir le contenu.

En desktop, la page a une hauteur minimale de 1 024 px. Le contenu occupe 8 colonnes centrées, avec 2 colonnes de chaque côté ; les composants de formulaire se limitent à 5 colonnes. Sous le contenu, un Button seul épouse son contenu ; lorsqu'il y a deux ou trois Button, chacun occupe 3 colonnes.

Le Footer est ferré en bas de l'écran lorsque le contenu est court. Si le contenu dépasse la hauteur de l'écran, il se place après celui-ci, sans le recouvrir.

Espacements :
- Sans Button de retour, entre le Header et le Stepper : 24 px en mobile et en desktop.
- Avec Button de retour : 24 px entre le Header et le Button, puis 16 px entre le Button et le Stepper.
- Entre le Stepper et le contenu : 40 px en mobile et 48 px en desktop.
- Entre les éléments ajoutés dans le contenu : 24 px.
- Entre le contenu et les éléments ajoutés après celui-ci, ou entre ces éléments, par exemple un message, un Checkbox ou les Button : 40 px en mobile et 48 px en desktop, sauf pour le Footer. En mobile, l'espace avant les Button peut augmenter pour les maintenir au-dessus du Footer.
- Entre les Button et le Footer : 48 px en mobile ; au minimum 64 px en desktop, avec un espace supplémentaire si nécessaire pour maintenir le Footer en bas de l'écran.

Les autres adaptations et les comportements de navigation, de validation et de conservation des données sont non documentés.

## Accessibilité
Le titre du Stepper est de niveau H1 ou H2. Lorsque le Header affiche son titre avec showTitle=true, celui-ci est le H1 de la page et le titre du Stepper est un H2. Dans les autres cas, si le Stepper est de niveau H2, la page conserve un titre H1. L'ordre de lecture et de tabulation, les annonces et la gestion du focus propres à cette page sont non documentés.

## Code
L'existence d'une implémentation de la page conforme à Canopée 3.0 est non documentée. Ne pas confondre ce template de page avec le composant de formulaire `FormLayout` de même nom présent dans le code.

Références :
- [Structure Figma mobile et desktop](https://www.figma.com/design/vwprvN2ELfI50pjU6MK1Ea/branch/UWk4fT45i82ESNhGaAnj6p/%E2%9C%A8-B2C-%E2%80%A2-Design-System-Canop%C3%A9e?node-id=21578-37940)
- [FormLayout dans le code React](../../../../packages/canopee-react/src/prospect-client/Layout/FormLayout/FormLayout.tsx)
- [Fiche Stepper](../../composants/stepper/stepper.md)

Imports et exemple d'assemblage conformes à Canopée 3.0 : Non documenté.

## Noms à ne pas employer
Non documenté.

## Décisions
Aucun.

## Points ouverts
- La version des design tokens et le JSON du template restent à préciser. En attendant : signaler.
- La composition en sections, la présence et le nombre maximal de l'Alert restent à définir. En attendant : signaler.
- Les autres règles de mise en page restent à préciser. En attendant : signaler.
- Les variantes, les interdits, les règles de rédaction, les comportements et l'accessibilité propres à la page restent à documenter. En attendant : signaler.
- La maquette affiche des pourcentages dans le Stepper, alors que sa fiche les interdit. En attendant : suivre la fiche Stepper et signaler l'écart de la maquette.
- L'implémentation et l'exemple d'assemblage conformes à Canopée 3.0 restent à documenter. En attendant : signaler.

## Pour l'IA qui lit cette fiche
Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
