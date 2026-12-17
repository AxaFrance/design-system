# Composants

Le nom d'un composant est celui que le designer cherche dans les assets Figma et celui que le développeur importe dans le code. Autant que possible, c'est le même. Cette page fixe les règles pour nommer un composant, puis les familles qui les rangent.

## Écrire le nom

Les noms s'écrivent en PascalCase, c'est-à-dire avec une capitale au début de chaque mot et sans séparateur. Exemple : TextInput. Les autres règles d'écriture valent pour toute la nomenclature : en anglais, sans accent, sans préfixe ni emoji.

- Figma prend le nom standard du marché, celui de [MUI](https://mui.com/material-ui/all-components/) ou de [component.gallery](https://component.gallery/components/). Quand le code exporte déjà le composant sous ce nom, les deux restent identiques. Exemple : Link.
- Quand le nom du code n'est pas standard, Figma prend quand même le nom standard. Le code s'aligne peu à peu, à chaque évolution du composant, et la fiche du composant donne le nom du code en attendant. Exemple : Dialog dans Figma, Modal dans le code.
- Le mot qui dit ce qu'est le composant vient en dernier, et les précisions avant, comme en anglais. Exemple : TextInput est un champ, DropdownMenu un menu, _PaginationItem un élément de Pagination. Exemple d'écart : ItemFile.
- Un même composant porte le même nom en B2C et en B2B.
- Le nom ne dit que ce qu'est le composant, sans statut, version ni emoji. Exemple d'écart : Button v2.
- Un sigle s'écrit comme un mot. Exemple : AiAnswer, et non AIAnswer.
- Les niveaux, les types et les orientations passent par les propriétés, pas par des composants séparés. Exemple : un seul Divider avec la propriété orientation, et non un Divider horizontal et un Divider vertical.
- Deux versions deviennent deux composants quand elles n'ont pas les mêmes propriétés. Exemple : un champ date a les propriétés de son calendrier, c'est un composant à part. Un champ mot de passe a les mêmes propriétés qu'un champ texte, c'est un type.

## Les sous-composants

Un sous-composant sert à construire les autres, il n'est pas posé tel quel dans une maquette. Il commence par un tiret bas et n'est pas publié.

- Un élément qui se répète, dans un même composant ou dans plusieurs, devient un sous-composant, plutôt que d'être reconstruit à chaque fois. Il se modifie ainsi à un seul endroit. Exemple : _Tab, l'onglet répété dans Tabs.
- Son nom reprend celui du composant qu'il construit, puis l'élément. Exemple : _PaginationItem pour un numéro de page de Pagination. Il reste ainsi rangé à côté de son parent.
- Le code reprend son nom sans le tiret bas. Exemple : _PaginationItem dans Figma, PaginationItem dans le code. Le code l'exporte encore sous le nom ItemPagination, et s'aligne peu à peu.
- Il est rangé dans la famille du composant qu'il construit. S'il en construit plusieurs, il va dans la famille de ce qu'il est. Exemple : _LeadingIcon construit le Heading, le ContentItem et le ClickItem. Il montre une icône, et va donc dans Content.
- S'il ne sert qu'à un seul composant, il n'a pas de Markdown à lui : le Markdown de ce composant porte ses règles, et son JSON est rangé dans le même dossier. Exemple : _PaginationItem, dans la fiche de Pagination. S'il sert à plusieurs composants, il a sa propre fiche, comme _LeadingIcon.

## Les modifications locales

Un composant ne se modifie pas localement : ni sa taille, ni ses espacements, ni ses couleurs, dans Figma comme en CSS. Un besoin particulier se traite avec l'équipe design system, qui fait évoluer le composant.

Seule exception, la largeur d'un composant qui suit celle de son conteneur dans le code. Dans Figma, ce composant a une largeur d'exemple, et le designer le règle en Fill container dans sa maquette. Exemple : Skeleton. Un trait vertical, comme le Divider en orientation=vertical, prend de même toute la hauteur de son conteneur, en Fill container en hauteur.

Dans Figma, un composant règle les composants qu'il contient par leurs propriétés, sans modifier leurs calques. Seule la couleur d'une icône se change sur le calque.

## Les composants du navigateur

Certains éléments sont affichés par le navigateur ou par le système du téléphone, et non par le code, comme la liste qui s'ouvre sous un select natif ou le clavier. Ils ont leurs propres composants, dans un dossier native. Exemple : native/SelectList. Dans la librairie Figma, ces composants ont leur page, nommée Native.

Ils reproduisent le rendu du système : leurs couleurs ne viennent pas des design tokens, et ils n'ont pas de fiche. Une propriété os choisit le système ou le navigateur reproduit, quand leur rendu diffère. Exemple : native/DatePicker, avec os=chrome et os=ios.

## Les composants archivés

Un composant archivé garde son nom, précédé du dossier _archive. Le tiret bas le retire de la librairie publiée. Exemple : _archive/List. Un composant remplacé, mais encore posé dans des maquettes ou des templates, garde son nom précédé du dossier _legacy, sur la page Legacy, en attendant d'être remplacé partout. Le tiret bas le retire aussi de la librairie publiée : il fonctionne là où il est posé, mais un designer ne peut plus l'insérer. Exemple : _legacy/ContentItemMono.

Un composant ne s'archive ni ne se supprime tant qu'un autre composant ou un template l'utilise. Ses instances passent d'abord au composant qui le remplace. Exemple : le bouton radio seul, utilisé par FormCard, est remplacé par un Radio en showLabel=false.

## Les familles

Chaque famille est une page de la librairie Figma. Le B2C et le B2B ont les mêmes familles, rangées par usage. Une famille sans composant garde sa page, et il n'y a pas de page à part pour les sous-composants.

La page porte simplement le nom de la famille, et les pages suivent l'ordre du tableau.

| Famille | Ce qu'elle regroupe |
|---|---|
| Actions | Ce qui déclenche une action : boutons, liens, cartes cliquables. |
| Forms | Les champs de formulaire et les éléments qui les accompagnent. |
| Navigation | Ce qui permet de se déplacer : onglets, pagination. |
| Content | Ce qui affiche une information : données, cartes de données, icônes, images. |
| Feedback | Ce qui répond à l'utilisateur : messages et indicateurs de chargement. |
| Progression | Ce qui montre l'avancement : étapes, frise, barre de progression. |
| Structure | Ce qui organise la page : accordéons, fenêtres, tableaux. |
| AI | Les composants des assistants IA. |
