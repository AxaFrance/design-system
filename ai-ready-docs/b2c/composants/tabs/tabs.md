# Tabs 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

Tabs permet à l'utilisateur de passer d'un contenu à l'autre, sans changer d'écran.

## Quand l'utiliser

### À utiliser pour

- Répartir les contenus d'une même page en sections de même niveau, que l'utilisateur consulte une à une. Exemple : « Garanties », « Documents » et « Paiements » sur la page d'un contrat.
- Passer d'une vue à l'autre d'une même liste. Exemple : « Contrats actifs » et « Anciens contrats ».

### À ne pas utiliser pour

- Mener vers une autre rubrique : prendre le menu du Header.
- Un parcours en étapes, à suivre dans l'ordre : prendre Stepper.
- Des contenus que l'utilisateur doit comparer ou voir ensemble : les afficher l'un sous l'autre.
- Afficher ou masquer un seul contenu : prendre Accordion.
- Passer d'une page à l'autre d'une liste : prendre Pagination.
- Lancer une action : prendre Button.

## Règles selon les propriétés

### fullWidth=false

Les _Tab gardent la largeur de leur libellé et s'alignent à gauche. C'est la valeur par défaut, pour la plupart des usages.

### fullWidth=true

Les _Tab se partagent toute la largeur de Tabs, à parts égales. fullWidth=true convient à deux ou trois _Tab aux libellés courts, surtout sur mobile. Dans Figma, le designer règle en Fill container chaque _Tab qu'il ajoute dans items.

### breakpoint=0

Sur un écran de moins de 1024 px de large. Les _Tab utilisent leur version mobile.

### state=hover

Le pointeur survole un _Tab.

### state=focus

Un _Tab a le focus clavier.

### state=press

L'utilisateur appuie sur un _Tab qui n'est pas sélectionné.

### selected=true

Sur un _Tab : c'est le _Tab dont le contenu s'affiche sous Tabs. Un seul _Tab est sélectionné à la fois, et il ne réagit plus au clic.

## Exemples

- Page d'un contrat, en breakpoint=1024 : fullWidth=false, trois _Tab, « Garanties » sélectionné, « Documents » et « Paiements ».
- Liste des contrats, en breakpoint=0 : fullWidth=true, deux _Tab, « Contrats actifs » sélectionné et « Anciens contrats ».

## Interdits

- Autre chose qu'un _Tab dans items, comme un Button ou un texte.
- Un _Tab en colorScheme=header dans Tabs.
- Plusieurs _Tab sélectionnés, ou aucun.
- Un _Tab sélectionné à l'état press : un _Tab déjà sélectionné ne réagit plus au clic.
- Modifier localement la hauteur, la couleur ou l'épaisseur du trait, dans Figma comme en CSS. Un besoin particulier se traite avec l'équipe design system.

## Contenu

- Deux _Tab au moins dans items. Chaque _Tab ([_tab.json](_tab.json)) a un libellé, obligatoire, sur une seule ligne, sans icône, badge ni compteur.
- Le nombre maximal de _Tab : Non documenté.
- Le contenu de chaque _Tab se place sous Tabs, dans la maquette. Tabs ne le contient pas.

## Rédaction

- Le libellé d'un _Tab est un nom ou un groupe nominal qui nomme le contenu, sans verbe. Exemple : « Garanties ». À éviter : « Voir les garanties ».
- Un ou deux mots de préférence, comme le recommande Carbon.
- Une majuscule au début seulement, sans point final.
- Deux _Tab d'un même Tabs n'ont jamais le même libellé.
- La longueur maximale du libellé : Non documenté.

## Comportement

- Tabs prend toute la largeur de son conteneur.
- Au chargement, le _Tab sélectionné est affiché, le premier par défaut.
- Un clic sur un _Tab affiche son contenu sous Tabs et masque les autres, sans recharger la page. Un clic sur le _Tab déjà affiché ne change rien.
- Un _Tab n'a pas d'état désactivé. Que faire d'un _Tab indisponible : Non documenté.
- Quand les _Tab dépassent la largeur de l'écran : Non documenté.

## Accessibilité

Un conteneur `role="tablist"` qui contient les _Tab. Chaque _Tab est un `<button type="button" role="tab">`, qui porte `aria-selected`, et `aria-controls` vers son contenu. Chaque contenu est un `role="tabpanel"`, relié à son _Tab par `aria-labelledby`. Les contenus des autres _Tab sont masqués à l'écran et au lecteur d'écran.

- La liste a un nom accessible, avec `aria-label` ou `aria-labelledby` vers le titre de la section. Exemple : `aria-label="Informations du contrat"`.
- Le nom accessible d'un _Tab est son libellé. Le lecteur d'écran annonce le nom, le rôle, l'état et la position. Exemple : « Garanties, onglet, sélectionné, 1 sur 3 ».
- La touche Tab place le focus sur le _Tab sélectionné. Les flèches gauche et droite passent au _Tab voisin et l'affichent, en boucle. Début et Fin vont au premier et au dernier _Tab.
- Depuis le _Tab sélectionné, la touche Tab va au contenu affiché. Quand ce contenu n'a aucun élément focusable, il porte `tabindex="0"` pour recevoir le focus.
- Le contenu affiché suit la liste dans le DOM, juste après elle.
- Le focus clavier reste toujours visible.
- Le WCAG demande un contraste de 4,5:1 au moins pour un texte. Il demande 3:1 pour ce qui montre un état.
- Hors sélection, le libellé en color/gray/700 atteint 8,5:1 sur fond blanc, 6,7:1 sur le fond du hover et 5,3:1 sur celui du press. Il atteint 15:1 quand le _Tab est sélectionné.
- Le trait du _Tab sélectionné atteint 15:1.
- L'anneau de focus atteint 6,9:1.
- La sélection se voit au trait sous le libellé, pas seulement à la couleur du texte.
- La zone cliquable fait toute la taille du _Tab, 48 px de haut au moins.

Référence : [ARIA Authoring Practices Guide, Tabs Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/).

## Code

Storybook : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-tabbar--tabbar). Pour chaque onglet, Storybook de ItemTabBar : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-itemtabbar--itemtabbar).

Code source : [dossier TabBar sur GitHub](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/TabBar), et [dossier ItemTabBar](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/ItemTabBar) pour chaque onglet.

Détail de l'implémentation : [page TabBar du plugin Copilot](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/10-navigation.md#tabbar), et [page ItemTabBar](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/10-navigation.md#itemtabbar).

Cette fiche sur GitHub : [tabs.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/tabs/tabs.md).

Import :

```tsx
import { TabBar } from "@axa-fr/canopee-react/prospect";
```

L'import du composant charge aussi ses styles. Il n'y a pas de CSS à importer en plus.

Exemple :

```tsx
<TabBar
  direction="center"
  items={[
    { title: "Contrats actifs", content: <ContratsActifs /> },
    { title: "Anciens contrats", content: <AnciensContrats /> },
  ]}
/>
```

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| Tabs | `TabBar` |
| fullWidth | `direction`, avec `left` pour fullWidth=false, la valeur par défaut, et `center` pour fullWidth=true (`TabBarCommon.tsx:16`) |
| items | `items`, une liste d'objets avec `title` et `content` |
| _Tab | `ItemTabBar`, affiché par TabBar pour chaque élément de `items` |
| Le libellé d'un _Tab | `title` |
| _Tab sélectionné | `aria-selected`, réglé au chargement par `preSelectedTabIndex`, l'index du _Tab affiché |
| Les états d'un _Tab | Sans équivalent, le navigateur applique les états |
| colorScheme d'un _Tab | Sans équivalent, ItemTabBar n'a qu'un jeu de couleurs (`ItemTabBarCommon.tsx:4`) |
| breakpoint | Sans équivalent, une media query change la taille à partir de 1024 px |
| Contenu sous Tabs | `content` de chaque élément de `items`, affiché par TabBar dans un `role="tabpanel"` |

TabBar se sert du libellé comme clé : deux `title` identiques entrent en conflit. Chaque élément de `items` accepte aussi `handleSelectTab`, appelé à chaque clic sur son _Tab, même déjà affiché, et à chaque flèche qui l'affiche, mais pas au chargement. TabBar garde le _Tab affiché en interne : `preSelectedTabIndex` ne sert qu'au premier affichage.

## Noms à ne pas employer

TabBar, onglets, barre d'onglets, tab bar, tab list, menu à onglets.

Ces noms désignent Tabs. Le seul nom à employer est Tabs, sauf dans le code, où le composant s'appelle `TabBar`.

## Décisions

- **1.0.0 - 19/11/26.** Dans Figma, les thèmes prospect et client partagent un seul Tabs et un seul _Tab. Leurs variantes étaient identiques.
- **1.0.0 - 19/11/26.** Le _Tab suit le pattern Hybride des principes d'interaction : un fond au hover et au press, et un trait de 2 px sous le libellé quand il est sélectionné. Un _Tab sélectionné n'a pas d'état press, car un _Tab déjà sélectionné ne réagit plus au clic.
- **1.0.0 - 19/11/26.** Le _Tab a une variante par largeur d'écran. Sur mobile, il fait 48 px de haut au moins, comme dans le code.
- **1.0.0 - 19/11/26.** Le _Tab a aussi un jeu de couleurs pour le menu du Header, qui remplace l'ancien _ItemMenu de Figma. Quand le Header sera documenté, le _Tab aura sa propre fiche, comme tout sous-composant partagé.
- **1.0.0 - 20/11/26.** fullWidth=true étire les _Tab sur toute la largeur, fullWidth=false les garde à la largeur de leur libellé. Le trait sous la liste existe dans les deux cas. La valeur par défaut est fullWidth=false, comme dans le code.
- **1.0.0 - 20/11/26.** Les _Tab se posent dans le slot items, du même nom que la prop du code. items remplace l'ancienne propriété itemsCount, qui limitait Tabs à deux ou trois _Tab.
- **1.0.0 - 20/11/26.** items n'accepte que des _Tab.
- **1.0.0 - 20/11/26.** En fullWidth=true, le designer règle en Fill container chaque _Tab qu'il ajoute dans items, car Figma n'étire pas tout seul un _Tab ajouté dans le slot.
- **1.0.0 - 20/11/26.** Dans Figma, Tabs a une largeur d'exemple, 522 px en desktop et 343 px en mobile.
- **1.0.0 - 20/11/26.** Tabs a une propriété breakpoint, avec une variante par largeur d'écran : breakpoint=1024 pour desktop et breakpoint=0 pour mobile. La valeur par défaut est breakpoint=1024.
- **1.0.0 - 23/11/26.** La propriété qui étire les _Tab s'appelle fullWidth, comme dans MUI. Elle s'appelait placement, mais center veut dire « centré » dans la nomenclature, alors que les _Tab s'étirent. Le code l'écrit `direction="center"`.
- **1.0.0 - 10/12/26.** Hors sélection, le libellé du _Tab passe de color/gray/900 à color/gray/700, dans tous les états. En color/gray/900, les _Tab non sélectionnés ressortaient presque autant que le _Tab sélectionné. Sur le fond gris du hover et du press, le libellé garde un contraste suffisant. Le jeu de couleurs du menu du Header ne change pas.
- **1.0.0 - 10/12/26.** L'anneau de focus du _Tab est arrondi à 4 px, comme celui de tout composant sans arrondi. Il était à angles droits.
- **1.0.0 - 15/12/26.** Le libellé du _Tab passe en label/1/semibold : 18 px en desktop et 16 px en mobile, au lieu de 16 et 14 px.

## Points ouverts

- **Taille du libellé dans le code.** Le code écrit le libellé à 14 px en mobile et à 16 px en desktop (`ItemTabBarCommon.css:3`, `ItemTabBarCommon.css:42`), contre 16 et 18 px dans Figma. En attendant : signaler.
- **Nom de la liste dans le code.** TabBar ne donne pas de nom accessible à sa liste `role="tablist"`, et ne permet pas d'en passer un (`TabBarCommon.tsx:109`). En attendant : signaler.
- **Focus du contenu dans le code.** TabBar ne met pas `tabindex="0"` sur le contenu affiché (`TabBarCommon.tsx:128`). En attendant : la rubrique Accessibilité de cette fiche s'applique.
- **Rendu de la liste dans le code.** Le trait sous la liste prend une couleur de l'ancienne palette, `--blue-200`, au lieu de color/gray/200 (`TabBarApollo.css:5`). En attendant : signaler.
- **Rendu des _Tab dans le code.** Le code affiche un trait de 4 px au hover et sur le _Tab sélectionné (`ItemTabBarCommon.css:24`), sans fond au hover ni au press (`ItemTabBarCommon.css:16`). Hors sélection, le libellé est en graisse regular (`ItemTabBarCommon.css:13`), et en bleu (`ItemTabBarApollo.css:5`). L'interligne vaut 125 % (`ItemTabBarCommon.css:14`). Le contour de focus est écarté de 2 px de tous les côtés (`ItemTabBarCommon.css:32`). Le _Tab fait 52 px de haut au moins en desktop (`ItemTabBarCommon.css:44`), contre 56 px dans Figma. Ses couleurs viennent de l'ancienne palette (`ItemTabBarCommon.css:6`). En attendant : signaler.
- **Largeur en fullWidth=true dans le code.** Le code ajoute à chaque _Tab la même part de la place libre (`TabBarCommon.css:22`) : un libellé plus long donne un _Tab plus large. En attendant : signaler.
- **_Tab choisi par la page.** TabBar ne permet pas à la page de changer le _Tab affiché après le premier affichage. En attendant : signaler.
- **_Tab indisponible.** Le _Tab n'a pas d'état désactivé dans Figma. TabBar ne transmet à ItemTabBar que `title` (`TabBarCommon.tsx:110`). Un `disabled` passé dans `items` reste donc sans effet, alors que le plugin Copilot l'annonce (`10-navigation.md:28`). En attendant : signaler.
- **Débordement.** Le comportement quand les _Tab dépassent la largeur de l'écran n'est pas défini. En attendant : signaler.
- **Nombre et longueur.** Ni le nombre maximal de _Tab, ni la longueur maximale de leur libellé ne sont fixés. En attendant : signaler.
- **Trait invisible au press.** Au press, un _Tab non sélectionné prend un fond color/gray/200, la couleur de son trait de 2 px. Le trait ne se voit donc plus. En attendant : signaler.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
