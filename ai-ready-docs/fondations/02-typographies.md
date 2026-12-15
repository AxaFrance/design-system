# Typographies

Un style de texte réunit la police, la graisse, la taille et l'interligne d'un texte. Les styles de Canopée sont dans la librairie Fondations Canopée, et chacune de leurs valeurs est reliée à une variable. Ils servent au B2C comme au B2B.

## Les styles

Un style se choisit selon le rôle du texte, jamais parce que sa taille tombe juste.

| Famille | Rôle | Exemple |
|---|---|---|
| heading | Titre de page ou de section, qui structure la page | Titre de page |
| title | Titre d'un composant ou d'une de ses parties, cliquable ou non | Titre de Card |
| subtitle | Texte court sous un title ou un heading, qui le complète | Sous-titre de Card |
| body | Texte qui se lit comme un contenu | Paragraphe de texte |
| label | Texte court qui nomme un élément d'interface ou dit son état | Texte de Button |
| caption | Annotation d'un champ de formulaire | Message d'erreur |

Ce rôle et cet exemple sont aussi la description de chaque style dans Figma.

Le titre d'un composant prend un style heading quand il est le titre d'une page, d'une section ou d'une fenêtre. Exemple : le titre du Dialog est en heading/h2, car le code en fait un `<h2>` (`ModalCoreHeaderCommon.tsx:37`, `HeadingCommon.tsx:73`). Le titre d'un bloc posé dans la page garde un style title, même quand le code en fait un titre HTML. Exemple : le titre de l'Alert est en title/1, et sa fiche donne son niveau de titre dans le code.

Une description prend la famille du rôle qu'elle joue. Elle est en body quand elle porte le message, comme dans Alert, Banner ou Dialog. Elle est en subtitle quand elle complète un titre, comme dans ClickItem ou ContentItem, et en caption quand elle annote un champ, comme dans FormLabel.

Un calque nommé caption n'annote pas forcément un champ. Dans ClickItem, il porte une légende discrète, comme « 45 € par mois », et prend un style subtitle.

Un même composant garde la même famille en B2C et en B2B. Le niveau peut changer pour garder la taille d'origine du B2C ou du B2B.

Tous les styles sont en Source Sans Pro, sauf heading/h1 et heading/h2, en Publico Headline dans le B2C. Le heading/h1 est en Publico Headline Light, et le heading/h2 en Publico Headline Bold.

## Un style s'adapte au B2C ou au B2B, et à l'écran

Le designer garde le même style et choisit le mode de la collection Typography sur son cadre : prospect-desktop ou prospect-mobile en B2C, distributeur en B2B. Le texte prend la taille et l'interligne de ce mode. Un composant qui a une propriété breakpoint fixe lui-même le mode de chaque variante, desktop ou mobile. Un composant sans breakpoint suit le mode de la maquette où il est posé. Seule exception, le Link reste réglé sur le mode desktop, pour garder la même taille sur tous les écrans.

En B2C, la taille dépend de l'écran. Le desktop commence à 1024 px, comme dans le code. Le B2B n'a qu'un mode.

| Style | B2C desktop | B2C mobile | B2B |
|---|---|---|---|
| heading/h1 | 40 / 50 | 28 / 36 | 22 / 28 |
| heading/h2 | 32 / 40 | 24 / 30 | 20 / 24 |
| heading/h3 | 24 / 30 | 20 / 24 | 18 / 24 |
| heading/h4 | 20 / 24 | 18 / 24 | 16 / 22 |
| title/1 | 20 / 24 | 18 / 24 | 20 / 24 |
| title/2 | 18 / 24 | 16 / 24 | 16 / 22 |
| subtitle/1 | 18 / 24 | 16 / 24 | 18 / 24 |
| subtitle/2 | 16 / 24 | 14 / 20 | 16 / 22 |
| subtitle/3 | 14 / 20 | 14 / 20 | 14 / 18 |
| body/1 | 18 / 24 | 18 / 24 | 18 / 24 |
| body/2 | 16 / 24 | 16 / 24 | 16 / 22 |
| body/3 | 14 / 20 | 14 / 20 | 15 / 20 |
| label/1 | 18 / 24 | 16 / 24 | 16 / 20 |
| label/2 | 16 / 24 | 14 / 20 | 14 / 16 |
| label/3 | 14 / 20 | 14 / 20 | 13 / 16 |
| caption/1 | 16 / 24 | 14 / 20 | 14 / 18 |
| caption/2 | 14 / 20 | 12 / 16 | 13 / 16 |

Le premier chiffre est la taille, le second l'interligne, en pixels. Un style en regular et sa version en semibold ont les mêmes valeurs.

## Le nom d'un style

- Un heading prend son niveau. Exemple : heading/h2.
- Les autres familles prennent leur numéro, puis leur graisse. Exemple : body/2/semibold.

Les styles ne sont ni soulignés ni barrés, comme dans le code. Le composant écrit lui-même le soulignement dans son CSS.

Les règles d'écriture sont celles de la nomenclature de Canopée : en minuscules, en anglais, sans accent, avec un tiret entre les mots.

## Les variables derrière les styles

Les variables de la collection Typography portent le nom du style, suivi de la propriété. Chaque style en a quatre : font-family, font-weight, font-size et line-height. Exemple : body/2/regular/font-size.

Chaque variable pointe vers une primitive dans chacun des trois modes.

Dans le code, les barres obliques deviennent des tirets, comme pour les primitives. Exemple : --heading-h1-font-size.

## Un besoin ?

Un style manque ? Les canaux Aide et demande de l'équipe Teams Canopée, B2C ou B2B, sont là pour en parler.
