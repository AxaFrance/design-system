# Link 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

Le Link est un texte cliquable qui mène vers une autre page, un autre endroit de la page ou un document, ou qui déclenche une action secondaire.

## Quand l'utiliser

### À utiliser pour

- Mener vers une autre page, un autre endroit de la page ou une ressource, comme un document à télécharger.
- Proposer un autre chemin quand l'utilisateur est bloqué. Exemple : « Trouver le numéro Siret » sous le champ Siret.
- Une action secondaire, posée à côté du texte qu'elle complète, comme « En savoir plus », « Modifier » ou « Voir plus ». Exemples : les actions d'un FormLabel, d'un Banner ou d'un ContentItemDuo. Cette action peut ouvrir un Dialog, comme « En savoir plus » de FormLabel.

### À ne pas utiliser pour

- Une action principale, comme envoyer un formulaire : prendre Button.
- L'action d'une ligne de liste, comme « Modifier » à droite d'une adresse dans un ContentItem : prendre un Button tertiary.
- Une navigation qui doit avoir l'apparence d'un bouton : prendre Button dans la maquette. Le code garde alors un Link, voir la rubrique Code.

## Règles selon les propriétés

### state=hover

Le pointeur survole le Link.

### state=focus

Le Link a le focus clavier.

### colorScheme=default

Sur un fond clair.

### colorScheme=inverse

Sur un fond foncé ou coloré, comme un pied de page bleu.

### size=medium

La taille par défaut, pour la plupart des Link.

### size=small

Un Link placé dans un composant compact, à côté d'un texte plus petit. Exemple : les actions « Modifier » et « En savoir plus » de FormLabel, ou « Voir plus » d'un Banner.

### showRightIcon=true

Pour un Link qui ouvre sa destination dans un nouvel onglet, avec l'icône icon/open-in-new. Pour un Link qui déplie un texte, comme « Voir plus », avec icon/keyboard-arrow-down, puis icon/keyboard-arrow-up pour « Voir moins ». Une autre icône à droite : Non documenté.

### showLeftIcon=true

Pour l'action « En savoir plus » d'un FormLabel, avec l'icône icon/info-outline. Les autres usages : Non documenté.

## Exemples

- Renvoi vers la FAQ dans un texte : colorScheme=default, label « Consulter la FAQ ».
- Document qui s'ouvre dans un nouvel onglet : showRightIcon=true, label « Document d'information sur le produit d'assurance (DIPA) ».
- Liens d'un pied de page bleu : colorScheme=inverse, label « Mentions légales ».

## Interdits

- Modifier localement la couleur, la taille ou le soulignement du Link, dans Figma comme en CSS. Un besoin particulier se traite avec l'équipe design system.

## Contenu

Un libellé obligatoire, et une icône au plus de chaque côté.

## Rédaction

- Le libellé fait 40 caractères au plus, sauf le nom complet d'un document.
- Le libellé commence par une majuscule, sauf quand il est dans une phrase. Le reste est en minuscules, sauf les sigles et les noms propres.
- Le libellé n'a ni pronom personnel ni possessif, comme « je », « vous » ou « mon ».
- Le libellé n'a pas de ponctuation finale, sauf quand il est dans un texte descriptif.

Le libellé se construit d'une de ces façons :

- Un verbe d'action et le sujet de la destination. Exemple : « Consulter la FAQ ».
- Le nom complet d'un document, puis son sigle entre parenthèses.
- Un verbe à l'infinitif seul, quand le Link mène vers la page où l'utilisateur modifie un élément. Exemple : « Modifier ». L'action d'une ligne de liste prend un Button tertiary. Une modification sur place passe par un Button, sauf une action secondaire posée à côté du texte qu'elle complète, comme « Modifier » dans un FormLabel, qui reste un Link.
- « En savoir plus » seul, quand sa place dans l'interface dit le sujet.
- Une adresse e-mail seule, dans une phrase ou sous un titre qui dit l'action.

## Comportement

- Un Link rendu en `<a>` ouvre sa destination au clic ou avec Entrée. Un Link rendu en `<button>` lance son action au clic, avec Entrée ou avec Espace.
- Le Link n'a pas d'état désactivé. Quand le champ qui le contient est désactivé, il garde sa couleur et reste cliquable.

## Accessibilité

Un élément `<a>` avec un `href`, de rôle ARIA link. Pour une action secondaire, un élément `<button>`, de rôle ARIA button. Quand cette action ouvre un Dialog, le `<button>` porte `aria-haspopup="dialog"`, comme un Button. Quand cette action déplie un texte, comme « Voir plus », le `<button>` porte `aria-expanded`.

- Le nom accessible est le libellé. Quand le libellé visible est peu explicite, comme « En savoir plus », le nom accessible le complète pour dire le sujet. Exemple : « En savoir plus sur la demande de carte grise ». La façon de le compléter : Non documenté.
- Chaque Link s'atteint avec la touche Tab, dans un ordre qui suit la lecture de la page.
- Le focus reste visible. Il n'est jamais retiré ni affaibli.
- La zone cliquable d'un Link seul mesure au moins 24 × 24 px, ou son centre est à 24 px au moins de celui de tout autre élément cliquable (WCAG 2.2). Un Link dans une phrase en est dispensé.
- Les Link qui vont ensemble, comme ceux d'un pied de page, sont regroupés dans une liste, pour que les lecteurs d'écran en annoncent le nombre.

Référence : [ARIA Authoring Practices Guide, Link Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/link/).

## Code

Storybook : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-link--link).

Code source : [dossier Link sur GitHub](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/Link).

Détail de l'implémentation : [page Link du plugin Copilot](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/01-button.md#link).

Cette fiche sur GitHub : [link.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/link/link.md).

Import :

```tsx
import { Link } from "@axa-fr/canopee-react/prospect";
```

L'import du composant charge aussi ses styles. Il n'y a pas de CSS à importer en plus.

Exemple :

```tsx
<Link href="/faq">Consulter la FAQ</Link>
```

Une icône se passe dans `leftIcon` ou `rightIcon`, sous la forme d'un élément React. Le code utilise lui-même `Svg` pour l'icône d'un nouvel onglet (`LinkCommon.tsx:72`). Exemple, un « Voir plus » qui déplie un texte :

```tsx
import keyboardArrowDown from "@material-symbols/svg-400/outlined/keyboard_arrow_down.svg";
import keyboardArrowUp from "@material-symbols/svg-400/outlined/keyboard_arrow_up.svg";
import { useState } from "react";
import { Link, Svg } from "@axa-fr/canopee-react/prospect";

const [open, setOpen] = useState(false);

<Link
  as="button"
  aria-expanded={open}
  onClick={() => setOpen(!open)}
  rightIcon={<Svg src={open ? keyboardArrowUp : keyboardArrowDown} />}
>
  {open ? "Voir moins" : "Voir plus"}
</Link>
```

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| label | `children` |
| colorScheme=default | Sans `variant` |
| colorScheme=inverse | `variant="inverse"` |
| showLeftIcon=true et leftIcon | `leftIcon` |
| showRightIcon=true et rightIcon | `rightIcon`, ou `openInNewTab`, qui affiche open_in_new à droite et ouvre la destination dans un nouvel onglet |
| Aucun équivalent | `variant="button-primary"` et six autres variantes `button-*`, pour un lien à l'apparence d'un Button |
| Aucun équivalent | `as`, pour rendre un `<button>` quand le Link porte une action secondaire (`as="button"`), ou le composant de navigation d'un routeur, comme celui de React Router |

Sans équivalent dans Figma : `className`. size n'a pas d'équivalent dans le code, qui n'a qu'une taille.

## Noms à ne pas employer

Lien, hyperlien, lien texte, Hyperlink, Anchor, TextLink.

Ces noms désignent Link. Le seul nom à employer est Link.

## Décisions

- **1.0.0 - 10/11/26.** Dans Figma, les thèmes prospect et client partagent un seul Link, celui du thème prospect.
- **1.0.0 - 10/11/26.** La propriété type est retirée. Les icônes s'affichent avec showLeftIcon et showRightIcon, et se choisissent avec leftIcon et rightIcon, les noms du code.
- **1.0.0 - 10/11/26.** Le Link suit les principes d'interaction du pattern Contour : pas d'état press, un soulignement qui passe à 2 px au survol et au focus sans changement de couleur, et un anneau au focus.
- **1.0.0 - 10/11/26.** Le soulignement est un calque underline, relié à border/width/1, puis à border/width/2 au survol et au focus. Figma ne laisse pas l'épaisseur du soulignement d'un texte changer d'une variante à l'autre quand le texte est relié à une propriété.
- **1.0.0 - 10/11/26.** Remplacée en partie le 10/12/26, pour le style du libellé. Le libellé garde la même graisse, semibold, dans toutes les variantes, parce que Figma ne laisse pas non plus la graisse d'un texte relié à une propriété changer d'une variante à l'autre. Il est en label/1/semibold en size=medium, et en label/2/semibold en size=small.
- **1.0.0 - 10/11/26.** Remplacée en partie le 10/12/26, pour la taille des icônes en size=small. Les icônes viennent de la librairie Fondations Canopée, comme tous les assets. Elles prennent la taille icon/size/medium en size=medium, et icon/size/extra-small en size=small.
- **1.0.0 - 10/11/26.** La hauteur du Link suit son contenu, comme dans le code (`LinkCommon.css:5`). Sans icône, le Link mesure l'interligne de son style de texte.
- **1.0.0 - 17/11/26.** Link a deux tailles : size=medium, la valeur par défaut, et size=small, avec un texte et des icônes plus petits, pour les actions de FormLabel.
- **1.0.0 - 17/11/26.** Les actions « Modifier » et « En savoir plus » de FormLabel passent par Link, rendu en `<button>` dans le code. Sans marge, elles s'alignent sur le libellé, comme le recommandent Primer, Atlassian et Polaris pour une action placée dans du texte.
- **1.0.0 - 17/11/26.** Remplacée le 25/11/26. Le texte, le soulignement et l'icône du Link prennent la couleur réservée aux éléments interactifs, color/blue/600, au lieu du color/blue/700 de la marque. En colorScheme=inverse, ils restent en color/white.
- **1.0.0 - 17/11/26.** Une navigation qui doit avoir l'apparence d'un bouton passe par Button dans la maquette, et par un Link en variante `button-primary`, `button-secondary`… dans le code, pour rester un lien. MUI et Polaris font de même, avec un bouton qui accepte une adresse.
- **1.0.0 - 24/11/26.** « Voir plus » et « Voir moins » d'un Banner passent aussi par un Link small, rendu en `<button>` dans le code, comme les actions de FormLabel.
- **1.0.0 - 25/11/26.** Le texte, le soulignement et l'icône du Link reprennent color/blue/700, la couleur de la marque, déjà utilisée par le code (`LinkCommon.css:13`, `tokens.css:45`). En colorScheme=inverse, ils restent en color/white. Cette décision remplace celle du 17/11/26.
- **1.0.0 - 27/11/26.** Un Link peut déclencher une action secondaire, posée à côté du texte qu'elle complète, et non plus seulement dans FormLabel et Banner. Le « En savoir plus » de ContentItemDuo en est un exemple. Une action principale reste un Button.
- **1.0.0 - 02/12/26.** Une action qui complète un contenu se choisit de la même façon dans Link et Button. Un Link sert dans un texte ou à côté d'un libellé. Un Button tertiary sert pour l'action d'une ligne de liste. Un Button à icône seule sert seulement quand la place manque pour un libellé.
- **1.0.0 - 02/12/26.** Un Link qui sert d'action secondaire peut ouvrir un Dialog, car il est rendu en `<button>`. Il porte alors `aria-haspopup="dialog"`, comme un Button.
- **1.0.0 - 02/12/26.** L'icône de droite sert aussi à un Link qui déplie ou replie un texte, avec icon/keyboard-arrow-down puis icon/keyboard-arrow-up, comme « Voir plus » dans le Banner.
- **1.0.0 - 10/12/26.** Le libellé passe en label/2/semibold en size=medium, et en label/3/semibold en size=small. Le Link garde ainsi la même taille sur tous les écrans : 16 px en size=medium et 14 px en size=small. Il reste réglé sur le mode desktop de la typographie, où label/2 fait 16 px, et n'a donc plus de propriété breakpoint. Pour le style du libellé, cette décision remplace celle du 10/11/26.
- **1.0.0 - 10/12/26.** Les icônes mesurent la hauteur de l'interligne du libellé : icon/size/small, 20 px, en size=small, et icon/size/medium, 24 px, en size=medium. Pour la taille des icônes en size=small, cette décision remplace celle du 10/11/26.
- **1.0.0 - 10/12/26.** L'anneau de focus est arrondi à 4 px, comme celui de tout composant sans arrondi. Il était à angles droits.

## Points ouverts

- **Graisse dans le code.** Le code met le Link en regular en colorScheme=inverse (`LinkCommon.css:178`). Figma le met en semibold partout. En attendant : signaler.
- **Survol dans le code.** Le code change la couleur du Link au survol et garde un soulignement de 1 px (`LinkCommon.css:11`, `LinkCommon.css:28`). En attendant : rien ne change à l'usage, l'écart se corrige dans le code.
- **Focus dans le code.** L'anneau de focus est en `--blue-650` et à 3 px du Link dans le code (`LinkCommon.css:34`, `LinkCommon.css:35`), contre color/blue/400 et 2 px dans Figma. En attendant : rien ne change à l'usage, l'écart se corrige dans le code.
- **Focus en inverse.** En colorScheme=inverse, l'anneau de focus color/blue/400 atteint 2,19:1 sur un fond color/blue/700, sous les 3:1 demandés par les principes d'interaction. En attendant : signaler.
- **Tailles dans le code.** Le code n'a qu'une taille de Link, 16 px en mobile et 18 px en desktop (`LinkCommon.css:8`, `LinkCommon.css:17`). En attendant : signaler.
- **Taille en mobile.** label/2 fait 14 px en mobile, alors que le Link garde 16 px en size=medium. En attendant : le Link reste réglé sur le mode desktop de la typographie, comme le dit la décision du 10/12/26 sur le style du libellé.
- **Icônes.** Aucune source ne dit quand utiliser l'icône de gauche hors d'un FormLabel, ni une icône de droite autre que icon/open-in-new et les flèches d'un texte qui se déplie. En attendant : signaler.
- **Nouvel onglet.** L'icône open_in_new du code n'a pas de texte alternatif (`LinkCommon.tsx:72`, `Svg.helpers.ts:28`) : un lecteur d'écran n'annonce pas l'ouverture dans un nouvel onglet. En attendant : signaler.
- **Libellé peu explicite.** L'ancienne documentation propose l'attribut `title` pour le compléter, alors que `title` n'est pas lu de façon fiable. En attendant : signaler.
- **Dialog dans le plugin Copilot.** Le plugin Copilot réserve Button à l'ouverture d'un Dialog (`01-button.md:190`). En attendant : suivre cette fiche.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
