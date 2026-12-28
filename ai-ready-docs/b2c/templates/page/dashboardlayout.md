# DashboardLayout 1.0.0

Utilise les design tokens de Canopée 1.0.0 ou d'une version plus récente.

## Description
Template de page. Le dashboard est la page d'accueil de l'espace client. Il présente les contrats du client et donne accès à son conseiller, à des devis et à des offres.

Les documents ne sont pas affichés dans le dashboard.

## Quand l'utiliser

### À utiliser pour
La page d'accueil de l'espace client.

### À ne pas utiliser pour
Les autres pages de l'espace client. Le template à utiliser dépend du besoin de la page.

## Règles selon les propriétés
Non documenté.

## Exemples
- Dashboard avec une Banner et une Alert.
- Dashboard sans Banner, Alert ni bloc promotionnel.
- Dashboard avec plusieurs contrats actifs et anciens.

## Interdits
- Ne pas utiliser ce template pour une autre page que l'accueil de l'espace client.
- Ne pas afficher les devis en 1 clic sur mobile.

## Composition

| Élément | Présence | Nombre maximal |
|---|---|---|
| Header Prospect | Requis | 1 |
| Banner | Facultative, sous le Header | 1 |
| Titre d'accueil | Requis | 1 |
| Bloc promotionnel | Facultatif | 1 |
| Conseiller | Requis | 1 |
| Devis en 1 clic | Requis sur desktop, absent sur mobile | 1 bloc |
| Alert | Facultative ; peut utiliser le multimessage | 1 |
| Mes contrats | Requis | 1 section |
| Nos offres pour vous | Requis | 1 section |
| Footer | Requis | 1 |

### Bloc promotionnel
Le bloc promotionnel apparaît dans la zone de gauche sur desktop. Il met en avant une offre de produit. Son composant est spécifique pour le moment.

### Conseiller
Un conseiller est toujours attribué au client. Le bloc utilise un ClickItem de type picture, avec titre et description visibles et sous-titre masqué.

Si la photo du conseiller n'est pas disponible, afficher la picture avec le logo.

### Devis en 1 clic
Le bloc contient au maximum cinq ClickItem et un Button secondary « Voir tous nos produits », dans le même conteneur. Le Button occupe toute la largeur disponible.

Les ClickItem utilisent une LeadingIcon de type icon, medium, blue, et un indicateur Button tertiary iconOnly avec chevron. Leur description est masquée. Leur sous-titre est masqué, sauf pour le devis « Compte bancaire », dont le sous-titre est affiché.

Exemples de devis : assurance auto, assurance habitation, compte bancaire et assurance santé.

### Mes contrats
La section comprend les Tabs « Contrats actifs » et « Anciens contrats ». Chaque contrat est présenté dans un ClickItem avec titre, sous-titre et description visibles et une LeadingIcon de type circle, medium, blue.

### Nos offres pour vous
La section présente au maximum trois offres. Le pattern de présentation des offres reste à définir.

## Rédaction
Le titre d'accueil suit la formulation « Bonjour Prénom Nom ».

Le Button du bloc devis porte le libellé « Voir tous nos produits ».

Le sous-titre du devis « Compte bancaire » peut présenter l'offre commerciale applicable, par exemple « Jusqu'à 200 € offerts ».

## Comportement

### Desktop
Le contenu est réparti sur une grille de 12 colonnes :
- À gauche, sur 3 colonnes : bloc promotionnel facultatif, conseiller, puis devis en 1 clic.
- À droite, sur 9 colonnes : Alert facultative, contrats, puis offres.
- Les contrats sont affichés à raison de trois par ligne, chaque contrat occupant 3 colonnes. Les contrats d'une même ligne ont la même taille.
- Les offres sont disposées sur une ligne de trois éléments maximum, chacun occupant 3 colonnes.

### Mobile
Les éléments s'empilent dans cet ordre : Header, Banner facultative, titre d'accueil, bloc promotionnel facultatif, conseiller, Alert facultative, contrats, offres, puis Footer.

Les devis en 1 clic ne sont pas affichés sur mobile.

### Contrats
L'onglet « Contrats actifs » est sélectionné par défaut.

Le nombre total de contrats n'est pas limité. Trois lignes sont affichées au maximum dans un premier temps ; une action « Voir plus » permet d'accéder aux contrats supplémentaires.

En cas d'échec de chargement des contrats, afficher une Alert d'erreur.

### Devis
Un clic sur un raccourci de devis mène au devis en ligne correspondant sur AXA.fr.

### Tailles intermédiaires
Adapter la grille aux breakpoints définis par Canopée.

## Accessibilité
Le titre d'accueil est le H1 de la page. « Mes contrats » est un H2. Les titres du conseiller, des devis et des offres sont des H3.

Cette hiérarchie est conservée provisoirement, bien que les H3 du conseiller et des devis apparaissent avant le H2 « Mes contrats » sur desktop.

Les règles particulières d'ordre de lecture, de navigation au clavier, d'annonces et de gestion du focus restent à préciser.

## Code
L'existence d'une implémentation DashboardLayout conforme à Canopée 3.0 est non documentée. Les imports et l'exemple d'assemblage restent à documenter.

Références :
- [Maquette desktop](https://www.figma.com/design/UWk4fT45i82ESNhGaAnj6p/DS-IA-ready?node-id=41844-199903)
- [Maquette mobile](https://www.figma.com/design/UWk4fT45i82ESNhGaAnj6p/DS-IA-ready?node-id=41844-201111)
- [Exemples Dashboard dans Storybook Client](../../../../apps/look-and-feel-stories/src/pages/Dashboard/Dashboard.stories.tsx)

## Noms à ne pas employer
Aucun.

## Décisions
Aucun.

## Points ouverts
- Le JSON du template n'est pas encore référencé. En attendant : signaler.
- Les règles de présence du bloc promotionnel restent à définir. En attendant : le bloc est facultatif.
- Le comportement au clic sur le conseiller reste à définir. En attendant : signaler.
- Le nombre minimal de raccourcis de devis et leur ordre restent à préciser. En attendant : respecter le maximum de cinq.
- La destination du Button « Voir tous nos produits » reste à préciser. En attendant : signaler.
- Le comportement des onglets sans contrat et le détail de « Voir plus » restent à préciser. En attendant : signaler.
- Le pattern et le comportement des offres restent à définir. En attendant : signaler.
- Les règles propres aux écrans intermédiaires restent à préciser. En attendant : utiliser les breakpoints Canopée et signaler les écarts.
- La hiérarchie des titres et l'accessibilité de la page restent à examiner. En attendant : conserver la hiérarchie indiquée et signaler le saut de niveau.
- L'implémentation et l'exemple de code conformes à Canopée 3.0 restent à documenter. En attendant : signaler.
- Les maquettes doivent être mises à jour selon les dernières règles, notamment l'ordre mobile, l'absence des devis sur mobile et le contenu du bloc devis. En attendant : suivre cette fiche et signaler les écarts.

## Pour l'IA qui lit cette fiche
Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
