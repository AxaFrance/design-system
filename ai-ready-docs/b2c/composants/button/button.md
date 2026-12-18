# Button 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

Le Button déclenche une action dans la page. Il porte un libellé, ou une icône seule en iconOnly=true. Son importance se règle avec hierarchy : primary pour l'action que l'utilisateur doit faire en priorité, secondary pour une action qui l'accompagne, tertiary pour une action complémentaire.

## Quand l'utiliser

### À utiliser pour

- Déclencher une action dans la page : soumettre, enregistrer, finaliser, continuer.
- Confirmer ou annuler une action dans un Dialog.
- Ouvrir un Dialog, un menu ou un panneau dans la page.
- Déclencher une action simple et courante, que l'icône suffit à faire comprendre, quand un libellé visible ne tient pas : iconOnly=true. Exemple : fermer une fenêtre, modifier un élément, afficher plus d'actions.

### À ne pas utiliser pour

- Naviguer vers une autre page : prendre Link. Seule exception, un appel à l'action qui doit avoir l'apparence d'un bouton, comme « Obtenir un tarif » : Button dans la maquette. Le code le rend avec un Link, voir les décisions.
- Une action posée dans un texte ou à côté d'un libellé, comme « En savoir plus » : prendre Link.
- iconOnly=true pour une action que l'icône seule ne rend pas évidente, ou pour une action critique qui demande une confirmation : garder le libellé.
- iconOnly=true pour l'action d'une ligne de liste, quand la place permet un libellé : prendre hierarchy=tertiary, avec un libellé.
- Activer ou désactiver une option : prendre Switch si l'effet est immédiat, sinon Checkbox.
- Choisir une option parmi plusieurs : prendre Radio ou Checkbox, ou FormCard pour une option présentée en carte.

## Règles selon les propriétés

### hierarchy=primary

L'action la plus importante de la page, celle que l'utilisateur doit faire en priorité. Une page n'a qu'un seul Button primary. Le Header, le Banner et chaque Dialog ont droit à leur propre primary, car ils ne font pas partie du contenu de la page. Le Button d'un encart promotionnel posé dans le contenu compte dans cette limite. Il sert aussi à valider un tarif ou un rendez-vous avec un conseiller à la fin d'un parcours.

### hierarchy=secondary

Une action moins prioritaire, qui accompagne le primary. Exemple : « Annuler » à côté de « Enregistrer ».

### hierarchy=tertiary

Une action complémentaire ou facultative, la plus discrète, souvent à côté d'un primary ou d'un secondary. Exemple : « Passer cette étape ».

### disabled=true

L'action existe mais n'est pas disponible pour l'instant, par exemple tant qu'un formulaire est incomplet. Un texte près du bouton dit pourquoi, sauf quand la raison se voit déjà à l'écran. Une action à laquelle l'utilisateur n'a pas droit n'apparaît pas : elle n'est jamais affichée désactivée.

### loading=true

L'action est lancée et le traitement est en cours, par exemple l'envoi d'un formulaire. Le bouton garde sa couleur et son libellé. Un _Spinner s'ajoute à droite du libellé, après l'icône de droite s'il y en a une. Le _Spinner prend la couleur du libellé. Il est blanc pour hierarchy=primary en colorScheme=default ou colorScheme=business. Il est aussi blanc pour hierarchy=secondary et hierarchy=tertiary en colorScheme=inverse. Il est bleu dans les autres cas. Dans Figma, loading=true n'existe qu'avec state=default : le focus d'un bouton en chargement n'y est pas représenté.

### colorScheme=default

Sur un fond clair, comme color/white. C'est la valeur par défaut.

### colorScheme=inverse

Sur un fond foncé ou coloré, par exemple dans un Banner ou un encart promotionnel. Les trois valeurs de hierarchy existent en colorScheme=inverse. Le choix entre primary, secondary et tertiary y suit les mêmes règles qu'en colorScheme=default.

### colorScheme=business

Seulement pour le bouton de souscription d'une page de tarif, quand cette page est une étape d'un parcours. À la dernière étape du parcours, le bouton qui valide le tarif est en colorScheme=default. Le bouton d'un Banner ou d'un encart promotionnel sur fond foncé ou coloré est en colorScheme=inverse.

### size=large

La taille par défaut, pour la plupart des actions. Exemples : les boutons d'un Dialog, « Précédent » et « Suivant » dans un parcours.

### size=medium

Le Button des actions du Header.

### size=small

Le plus petit Button, surtout en hierarchy=tertiary, mais possible avec tous les niveaux. Exemple : l'action d'une ligne de liste.

### iconOnly=true

Le bouton n'affiche qu'une icône, sans libellé visible, quand la place manque pour un libellé. Il est rond et mesure 40 px sur tous les écrans. Il n'existe qu'en size=medium, et qu'en colorScheme=default ou colorScheme=inverse. En loading=true, un _Spinner remplace l'icône. Son nom accessible est obligatoire, voir la rubrique Accessibilité. La flèche d'un ClickItem est un Button en iconOnly=true et hierarchy=secondary, sans action propre : elle signale que tout le ClickItem se clique.

### breakpoint=0

Sur un écran de moins de 1024 px de large. size=large et size=medium prennent une hauteur plus petite, sauf en iconOnly=true, et size=small garde la sienne. Le libellé utilise la version mobile de son style de texte.

## Exemples

- Action principale d'un formulaire : hierarchy=primary, label « Enregistrer ».
- Début et fin d'un parcours : hierarchy=primary, label « Commencer », puis « Finaliser ».
- Confirmation dans un Dialog en type confirmation : hierarchy=primary, label « Confirmer la résiliation » plutôt que « Oui », et hierarchy=secondary, label « Annuler ».
- Étape facultative d'un parcours : hierarchy=primary, label « Continuer », et hierarchy=tertiary, label « Passer cette étape ».
- Encart promotionnel sur fond bleu : hierarchy=primary, colorScheme=inverse, label « Obtenir un tarif ».
- Formulaire en cours d'enregistrement : hierarchy=primary, loading=true, label « Enregistrer ».
- Fermer un Dialog : iconOnly=true, hierarchy=tertiary, icon icon/cross, nom accessible « Fermer la fenêtre ».
- Modifier une ligne de liste, faute de place pour un libellé : iconOnly=true, hierarchy=tertiary, icon icon/edit, nom accessible « Modifier l'adresse ».
- Ouvrir un menu d'actions : iconOnly=true, hierarchy=tertiary, icon icon/more-vert, nom accessible « Afficher plus d'actions ».
- Fermer un Banner : iconOnly=true, hierarchy=tertiary, colorScheme=inverse, icon icon/cross, nom accessible « Fermer la bannière ».

## Interdits

- colorScheme=business avec une autre hierarchy que primary.
- iconOnly=true en size=large, en size=small ou en colorScheme=business.
- Un Button qui a sa propre action dans un composant cliquable en entier, comme une ligne de liste qui ouvre une page. L'utilisateur ne saurait pas ce que fait son clic, et le HTML interdit un bouton dans un bouton.
- Une icône prise ailleurs que dans la bibliothèque d'icônes de Canopée, Material Symbols dans le code.
- loading=true avec disabled=true, state=hover ou state=press.
- Modifier localement la taille ou les couleurs du bouton, dans Figma comme en CSS. Un besoin particulier se traite avec l'équipe design system.
- Ajouter un calque dans le bouton au lieu d'activer un emplacement d'icône.

## Contenu

- Un libellé, obligatoire, sur une seule ligne, sauf en iconOnly=true.
- En iconOnly=true, une icône, obligatoire, et un nom accessible, obligatoire, qui n'est pas affiché.
- Avec un libellé, une icône au plus, à gauche avec showLeftIcon et leftIcon, ou à droite avec showRightIcon et rightIcon. Le composant permet les deux, mais l'usage n'en garde qu'une.
- L'icône prend toujours la couleur du texte.

## Rédaction

- **Forme.** Un verbe à l'infinitif suivi d'un complément : « Obtenir un tarif », « Contacter un conseiller », « Trouver une agence ». Le verbe seul suffit pour une action courante : « Annuler », « Fermer », « Continuer ». Pas de verbe conjugué, pas de « je ».
- **Sens.** Le libellé décrit l'action déclenchée, sans formule générique.
- **Longueur.** 35 caractères et 5 mots au plus, espaces compris.
- **Casse.** Une majuscule au début, pas de ponctuation finale. Jamais tout en majuscules, ni une majuscule à chaque mot.
- **Pronoms.** « mon », « ma » ou « mes » seulement si le bouton mène à l'Espace Client connecté. « notre » ou « nos » seulement dans une communication institutionnelle. Jamais « votre ». « nous » seulement pour un bouton de contact, comme « Nous contacter », ou pour mener vers une offre depuis un encart promotionnel.
- **Parcours à étapes.** « Commencer » au début, « Finaliser » à la fin, « Précédent » et « Suivant » entre deux étapes, « Retour » pour quitter, plutôt que « Revenir » ou « Retourner ».
- **Nom accessible.** En iconOnly=true, le nom accessible décrit l'action, pas l'icône : « Fermer », et non « Croix ». Il suit la même forme que le libellé, avec un complément si plusieurs actions se ressemblent dans la page : « Modifier l'adresse ».
- **Dialog.** Le bouton reprend les termes du titre ou du texte du Dialog, avec la même formulation pour une même action. Si le titre pose une question, le bouton y répond. Si la réponse est oui ou non, il précise l'action par un verbe.

## Comportement

- Un clic ou une activation au clavier déclenche une seule action, jamais deux effets différents.
- Au repos, le bouton est à l'état par défaut ou désactivé. Le survol, l'appui et le focus ne viennent que de l'interaction.
- Désactivé, le bouton ne réagit ni au clic ni au clavier.
- Pendant un chargement, le bouton ne réagit ni au clic ni au clavier, et son aspect ne change pas au survol ni à l'appui. Contrairement à un bouton désactivé, il reste atteignable au clavier et garde son anneau de focus.
- Sur desktop, plusieurs boutons voisins s'affichent sur une même ligne. Sur mobile, ils s'empilent en colonne, sauf dans un parcours ou un Dialog, où ils restent sur une ligne.
- Sur une ligne, le primary est le dernier bouton à droite, dans un Dialog comme dans un parcours.

## Accessibilité

Un élément `<button>` natif, de rôle ARIA button.

- `type="button"` par défaut. `type="submit"` quand il envoie un formulaire.
- `aria-expanded` et `aria-controls` quand il ouvre ou ferme une zone de la page.
- `aria-haspopup="dialog"` quand il ouvre un Dialog. Quand il ouvre un panneau par-dessus la page, comme le DropdownMenu en desktop, il porte `popovertarget`, qui ouvre le panneau, `aria-controls`, qui pointe vers son `id`, et `aria-expanded`, qui dit s'il est ouvert. `aria-haspopup="menu"` ne sert qu'à un menu qui se parcourt avec les flèches du clavier.
- `aria-busy="true"` et `aria-disabled="true"` pendant un chargement, à la place de l'attribut `disabled`, pour que le bouton garde le focus.
- Le libellé visible nomme l'action. Un nom accessible avec aria-label ne sert que si aucun libellé pertinent n'est possible.
- En iconOnly=true, le nom accessible passe par `aria-label`, obligatoire. `aria-labelledby` le remplace quand un texte de la page, même masqué, nomme déjà l'action. `title` peut compléter le nom, jamais le remplacer.
- Le lecteur d'écran annonce le nom du bouton quand il reçoit le focus.
- Un chargement est annoncé, par exemple « Chargement en cours ».
- L'indicateur de focus reste toujours visible.
- Le texte contraste avec le fond à 4,5:1 au moins, l'icône d'un bouton en iconOnly=true à 3:1 au moins, et l'anneau de focus à 3:1 au moins en colorScheme=default (WCAG).
- La zone cliquable mesure au moins 24 × 24 px (WCAG 2.2).
- Un bouton désactivé n'est pas atteignable au clavier. La raison de l'indisponibilité est donc écrite dans le texte autour, pas seulement dans le bouton.
- Le bouton s'atteint avec Tab et s'active avec Entrée ou Espace, dans un ordre de tabulation logique.
- Des actions liées sont réunies dans un conteneur de rôle group, qui porte un nom. Le lecteur d'écran annonce ce nom à l'entrée du groupe. Exemple : « Actions sur le devis » pour Modifier et Supprimer.

Référence : [ARIA Authoring Practices Guide, Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/).

## Code

Storybook : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-button--button).

Code source : [dossier Button sur GitHub](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/Button).

Détail de l'implémentation : [page Button du plugin Copilot](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/01-button.md#button).

Cette fiche sur GitHub : [button.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/button/button.md).

En iconOnly=true, le code utilise encore un composant à part, ClickIcon : [Storybook de ClickIcon](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-clickicon--clickicon), [dossier ClickIcon sur GitHub](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/ClickIcon) et [page ClickIcon du plugin Copilot](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/01-button.md#clickicon).

Import :

```tsx
import { Button, ClickIcon } from "@axa-fr/canopee-react/prospect";
```

L'import du composant charge aussi ses styles. Il n'y a pas de CSS à importer en plus.

Exemples :

```tsx
<Button variant="primary" onClick={save}>Enregistrer</Button>

import arrowForward from "@material-symbols/svg-400/outlined/arrow_forward.svg";
import { Icon } from "@axa-fr/canopee-react/prospect";

<Button variant="primary" iconRight={<Icon src={arrowForward} size="S" variant="primary" />}>
  Continuer
</Button>

import closeIcon from "@material-symbols/svg-400/outlined/close.svg";

<ClickIcon src={closeIcon} variant="ghost" aria-label="Fermer" onClick={onClose} />
```

Un appel à l'action qui mène vers une autre page s'écrit avec `Link`, pour rester un lien. Le `Link` prend alors la même valeur de `variant` que le Button, précédée de `button-`, comme le montre le tableau des écarts (`LinkCommon.tsx:9`).

```tsx
import { Link } from "@axa-fr/canopee-react/prospect";

<Link variant="button-primary" href="/devis">Obtenir un tarif</Link>
```

Les rubriques avant Code emploient les noms de Figma. Le tableau des écarts donne leurs noms dans le code. Exemple : hierarchy=primary devient `variant="primary"`.

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| hierarchy=primary | `variant="primary"` |
| hierarchy=primary, colorScheme=business | `variant="primary-business"` |
| hierarchy=primary, colorScheme=inverse | `variant="primary-inverse"` |
| hierarchy=secondary | `variant="secondary"` |
| hierarchy=secondary, colorScheme=inverse | `variant="secondary-inverse"` |
| hierarchy=tertiary | `variant="tertiary"` |
| label | `children` |
| leftIcon, affichée par showLeftIcon | `iconLeft` |
| rightIcon, affichée par showRightIcon | `iconRight` |
| loading | `loading` |
| iconOnly=true | `ClickIcon` |
| icon, en iconOnly=true | `src` de `ClickIcon` |
| iconOnly=true, hierarchy=secondary | `ClickIcon variant="default"` |
| iconOnly=true, hierarchy=tertiary | `ClickIcon variant="ghost"` |
| iconOnly=true, disabled=true | `ClickIcon iconVariant="disabled"` |

`variant` vaut `primary` par défaut. Le code n'a pas de variante pour hierarchy=tertiary en colorScheme=inverse. Sans équivalent dans le code : state, que le code rend par `:hover`, `:focus-visible` et `:active`. size n'a pas d'équivalent non plus : le code n'a qu'une taille. breakpoint n'a pas d'équivalent non plus. Dans le code, une media query agrandit seulement le libellé à partir de 1024 px, et le bouton garde la même hauteur. Sans équivalent dans Figma : `type`, qui vaut `button` par défaut, les autres attributs HTML du `<button>`, et la variante `ghost`. `ClickIcon` n'a pas d'équivalent pour hierarchy=primary, colorScheme=inverse et loading=true. Sa prop `size` vaut `S` par défaut, soit les 40 px du Button en iconOnly=true. `iconVariant` accepte toutes les variantes d'`Icon`, avec `primary` par défaut (`ClickIconCommon.tsx:15` et `24`), mais seule la valeur `disabled` a un équivalent dans Figma.

## Noms à ne pas employer

Bouton, CTA, call to action, bouton d'action, bouton principal, bouton secondaire, Button Primary, Button Secondary, Button Tertiary, Ghost Button, IconButton, ClickIcon, Click Icon, bouton icône, bouton d'icône, icône cliquable, icon button.

Ces noms désignent Button. Le seul nom à employer est Button, sauf dans le code, où un Button en iconOnly=true s'écrit avec `ClickIcon`.

## Décisions

- **1.0.0 - 16/09/26.** L'importance s'appelle hierarchy, et non variant comme dans le code, parce que variant a déjà un sens dans Figma.
- **1.0.0 - 14/10/26.** Les quatre boutons Figma, ButtonPrimary, ButtonSecondary, ButtonTertiary et ButtonGhost, sont fusionnés en un seul Button, pour suivre la nomenclature et le code.
- **1.0.0 - 16/10/26.** Remplacée en partie le 30/10/26, pour le secondary, et le 24/11/26, pour le secondary inverse. Button garde trois niveaux et une seule logique d'interaction : chaque état descend d'un cran dans la même palette, et le focus reprend le survol avec un anneau. Le secondary devient un bouton plein clair. Le bouton à contour, le secondary inverse et le ghost disparaissent. Le code sera mis à jour pour suivre.
- **1.0.0 - 16/10/26.** Remplacée le 16/11/26. La taille d'écran passe par les modes de variables, et non par des variantes. Le composant a un mode par défaut, desktop, et le mode mobile se choisit sur l'instance.
- **1.0.0 - 16/10/26.** Remplacée le 02/11/26. Les actions « Modifier » et « En savoir plus » de FormLabel ne passent pas par Button, mais par un sous-composant propre à FormLabel.
- **1.0.0 - 23/10/26.** Le code actuel correspond à l'ancien Button et à l'ancienne nomenclature. Il sera mis à jour pour suivre ce composant. Le tableau des écarts relie donc les niveaux par leur nom, et non par leur rendu actuel, et il se videra quand le code aura suivi.
- **1.0.0 - 23/10/26.** Remplacée en partie le 10/12/26, pour l'alternative IconButton. Les règles ajoutées en rédigeant la fiche sont validées : les alternatives Link, IconButton, Switch et FormCard, la règle de disabled=true, et les seuils de contraste et de taille.
- **1.0.0 - 23/10/26.** Les règles de Comportement, d'Accessibilité et de Rédaction, reprises de la page Zeroheight de Button Primary, valent pour tous les niveaux.
- **1.0.0 - 23/10/26.** Remplacée le 10/12/26. Le thème passe par une variante `_theme`, prospect ou client, parce que la forme change : l'arrondi et les marges. Les modes de variables restent réservés aux thèmes de couleurs. Le composant n'utilise que des variables de Fondations.
- **1.0.0 - 27/10/26.** Remplacée le 10/12/26. Une action représentée par une icône seule passe par un composant dédié, IconButton, et non par une variante de Button. Ses règles diffèrent : pas de libellé visible, et un nom accessible obligatoire. Son nom suit le standard du marché.
- **1.0.0 - 27/10/26.** Remplacée en partie le 02/12/26, pour le Banner. Une page n'a qu'un seul Button primary, sans compter le Header, et non un seul par zone. Le primary d'une bannière compte dans cette limite. Un Dialog a droit à son propre primary.
- **1.0.0 - 27/10/26.** Remplacée le 02/11/26. colorScheme=business sert aux actions liées à la souscription ou à une offre commerciale.
- **1.0.0 - 27/10/26.** Sur mobile, plusieurs boutons voisins s'empilent en colonne, sauf dans un parcours.
- **1.0.0 - 28/10/26.** Button a une variante loading dans Figma, comme dans le code, parce que les designers en ont besoin dans leurs maquettes.
- **1.0.0 - 30/10/26.** En chargement, le bouton garde sa couleur, affiche un _Spinner et ne réagit plus. Il n'utilise pas l'attribut `disabled`, pour garder le focus.
- **1.0.0 - 30/10/26.** Remplacée le 09/12/26. Le secondary redevient un bouton à contour, comme l'ancien ButtonSecondary. Au survol et à l'appui, il prend le fond du tertiary dans le même état. Cette décision remplace celle du 16/10/26, qui en faisait un bouton plein clair.
- **1.0.0 - 30/10/26.** Button a trois tailles, selon sa hauteur : size=large (56 px), size=medium (48 px) et size=small (32 px). La valeur par défaut est size=large. Un Button en hierarchy=tertiary et size=small remplace l'ancien ButtonGhost.
- **1.0.0 - 02/11/26.** Sur une ligne, le primary est le dernier bouton à droite.
- **1.0.0 - 02/11/26.** colorScheme=business ne sert que sur une page de tarif, dans un parcours. Le bouton d'une bannière sur fond foncé ou coloré est en colorScheme=inverse. À la dernière étape d'un parcours, le bouton qui valide le tarif est en colorScheme=default. Cette décision remplace celle du 27/10/26, qui ouvrait business à toute offre commerciale.
- **1.0.0 - 02/11/26.** Chaque taille a son usage : size=large pour la plupart des actions, size=medium pour le Header, size=small surtout en hierarchy=tertiary, mais possible avec tous les niveaux.
- **1.0.0 - 02/11/26.** Remplacée le 17/11/26. Les actions « Modifier » et « En savoir plus » de FormLabel passent par un Button en size=small. Cette décision remplace celle du 16/10/26, qui prévoyait un sous-composant propre à FormLabel.
- **1.0.0 - 04/11/26.** Remplacée en partie le 09/12/26, pour le secondary. Au repos, le secondary et le tertiary n'ont pas de fond. Le bouton désactivé garde son fond gris.
- **1.0.0 - 16/11/26.** Button a une propriété breakpoint, avec une variante par largeur d'écran : breakpoint=1024 pour desktop et breakpoint=0 pour mobile. La valeur par défaut est breakpoint=1024. Sur desktop, les hauteurs restent celles du 30/10/26 : 56, 48 et 32 px. Sur mobile, size=large mesure 48 px, size=medium 40 px et size=small 32 px. Cette décision remplace celle du 16/10/26, qui gérait la taille d'écran avec les modes de variables.
- **1.0.0 - 16/11/26.** Dans Figma, la hauteur de chaque taille est une hauteur minimale. Un contenu plus haut agrandit le bouton, mais le bouton ne descend jamais sous cette hauteur.
- **1.0.0 - 17/11/26.** Les actions « Modifier » et « En savoir plus » de FormLabel passent par Link, rendu en `<button>` dans le code. Cette décision remplace celle du 02/11/26, qui les faisait passer par un Button en size=small.
- **1.0.0 - 17/11/26.** Un appel à l'action qui mène vers une autre page garde l'apparence d'un Button dans la maquette, mais devient un Link dans le code, pour rester un lien. Le Link du code a pour cela des variantes `button-primary`, `button-secondary`… MUI et Polaris font de même, avec un bouton qui accepte une adresse.
- **1.0.0 - 17/11/26.** En size=small, le _Spinner d'un Button en chargement prend sa taille x-small, de 16 px, ajoutée pour l'occasion, au lieu d'un _Spinner réduit localement.
- **1.0.0 - 24/11/26.** Remplacée en partie le 09/12/26, pour le fond et la border du secondary. hierarchy=secondary et hierarchy=tertiary ont aussi une variante colorScheme=inverse, pour une action moins prioritaire sur un fond foncé ou coloré. Ils suivent les états du colorScheme=default : seul le fond change, et le libellé, l'icône et la border du secondary restent en color/white. Au hover et au focus, le fond passe en color/blue/800, la nuance qui suit un fond color/blue/700, puis en color/blue/900 au press. Désactivés, ils prennent le rendu du colorScheme=default : un fond color/gray/050, sans border, et un libellé color/gray/400. Le secondary inverse, retiré le 16/10/26, revient donc.
- **1.0.0 - 25/11/26.** Remplacée en partie le 09/12/26, pour la border. Le Button reprend color/blue/700, la couleur de la marque, déjà utilisée par le code. En colorScheme=default et hierarchy=primary, son fond passe en color/blue/800 au hover et au focus, puis en color/blue/900 au press. En colorScheme=default, dans les autres niveaux, le texte, l'icône, le _Spinner et la border passent en color/blue/700.
- **1.0.0 - 02/12/26.** Comme celui du Header, le Button primary du Banner ne compte pas dans la limite d'un seul primary par page, car le Banner porte un message de service. Pour le Banner, cette décision remplace celle du 27/10/26.
- **1.0.0 - 02/12/26.** Une action qui complète un contenu se choisit de la même façon dans Link et Button. Un Link sert dans un texte ou à côté d'un libellé. Un Button en hierarchy=tertiary sert pour l'action d'une ligne de liste. Un Button en iconOnly=true sert seulement quand la place manque pour un libellé.
- **1.0.0 - 09/12/26.** Le secondary redevient un bouton plein clair, sans border. Il suit le modèle de Base Web, le design system d'Uber. Son fond passe de color/blue/050 au repos à color/blue/100 au hover et au focus, puis à color/blue/200 au press. Cette décision remplace celle du 30/10/26, qui en faisait un bouton à contour, celle du 04/11/26 pour le secondary, et celle du 25/11/26 pour la border.
- **1.0.0 - 09/12/26.** En colorScheme=inverse, le secondary n'a pas de border. Son fond passe de color/blue/800 au repos à color/blue/900 au hover et au focus. Au press, il garde ce color/blue/900, car c'est la nuance la plus foncée de la palette. Pour le fond et la border du secondary, cette décision remplace celle du 24/11/26.
- **1.0.0 - 10/12/26.** Canopée ne garde que le thème prospect. La propriété _theme et les variantes client sont supprimées, et les instances passent sur les variantes prospect. Cette décision remplace celle du 23/10/26 sur le thème.
- **1.0.0 - 10/12/26.** Button et IconButton deviennent un seul composant, Button, avec une variante iconOnly. Les développeurs de Canopée prévoient de fusionner aussi `Button` et `ClickIcon` dans le code. Cette décision remplace deux décisions : celle du 27/10/26, qui faisait de l'icône seule un composant à part, et la validation d'IconButton comme alternative, dans celle du 23/10/26.
- **1.0.0 - 10/12/26.** En iconOnly=true, le Button garde le rendu de l'ancien IconButton : rond, 40 px sur tous les écrans, et seulement en size=medium. Aucun usage actuel ne pose un bouton à icône à côté d'un Button. Les autres tailles s'ajouteront si un besoin apparaît.
- **1.0.0 - 10/12/26.** En iconOnly=true, le Button n'a pas de colorScheme business, comme l'ancien IconButton. Une souscription demande un libellé.
- **1.0.0 - 10/12/26.** En iconOnly=true et loading=true, un _Spinner de 24 px remplace l'icône. L'icône est rangée dans un cadre content masqué, sinon elle réapparaîtrait dès que le designer change d'icône.
- **1.0.0 - 10/12/26.** Chaque élément existe dans les deux valeurs d'iconOnly, masqué là où il ne s'affiche pas, comme le veut la règle des calques. Une instance garde ainsi son libellé et son icône quand le designer change de valeur.

## Points ouverts

- **Rendu du code.** Tant que le code n'a pas suivi, le rendu diffère de Figma : `secondary` a un fond blanc au repos et n'a pas les mêmes couleurs au hover et au press, `tertiary` est un bouton plein clair, le press éclaircit au lieu de foncer, et `ghost` existe encore. En attendant : le code utilise les noms du tableau des écarts, et n'utilise plus `ghost`.
- **Inverse dans le code.** `secondary-inverse` prend un fond gris clair et un libellé bleu au hover et au press (`ButtonApollo.css:125`). Figma garde le libellé en color/white et fonce le fond, jusqu'à color/blue/900. Le code n'a pas de tertiary inverse. En attendant : signaler.
- **Autres fonds foncés.** Les nuances color/blue/800 et color/blue/900 du secondary et du tertiary en colorScheme=inverse sont prévues pour un fond color/blue/700. Sur un autre fond foncé ou coloré, comme celui du Banner, elles pourraient former une tache. En attendant : signaler.
- **Chargement dans le code.** Le code désactive le bouton pendant un chargement (`disabled={disabled || loading}`). Le bouton et son _Spinner deviennent gris, et le bouton perd le focus. Il n'a pas non plus `aria-busy`. Le code affiche aussi ce _Spinner sur un bouton seulement désactivé. En attendant : `loading` s'utilise sans surcharge de style, l'écart se corrige dans le code.
- **Anneau de focus.** Il est en color/blue/400 et à 2 px du bouton dans Figma, en `--blue-650` et à 3 px dans le code. En attendant : rien ne change à l'usage, l'écart se corrige dans le code.
- **Focus en inverse.** En colorScheme=inverse, l'anneau de focus color/blue/400 atteint 2,19:1 sur un fond color/blue/700, sous les 3:1 demandés par les principes d'interaction. En attendant : signaler.
- **Groupe de boutons.** Hors du Dialog, qui fixe son propre ordre, l'ordre des boutons à gauche du primary n'est pas documenté, ni celui des boutons empilés en colonne sur mobile, ni la place du groupe dans la page (aligné à gauche, centré ou aligné à droite). En attendant : signaler.
- **Autres usages du medium.** En dehors du Header et des Button en iconOnly=true, size=medium peut servir dans des cas précis, qui ne sont pas encore documentés. En attendant : signaler.
- **Tailles dans le code.** Le code n'a pas de propriété de taille, et son bouton mesure 56 px sur desktop comme sur mobile. En attendant : signaler.
- **Deux composants dans le code.** Le code a encore `Button` et `ClickIcon`. En attendant : un Button en iconOnly=true s'écrit avec `ClickIcon`, selon le tableau des écarts, toujours avec un nom accessible. hierarchy=primary et colorScheme=inverse ne s'y utilisent pas.
- **Chargement de ClickIcon.** `ClickIcon` n'a pas de chargement. En attendant : signaler.
- **Primary en iconOnly=true.** Rien ne dit si un Button primary en iconOnly=true compte dans la limite d'un seul primary par page. En attendant : signaler.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
