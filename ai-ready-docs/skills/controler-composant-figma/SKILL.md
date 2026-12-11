---
name: controler-composant-figma
description: Contrôler un composant de la librairie Figma Canopée et toutes ses instances après une modification par script (fusion de thèmes, nomenclature, états, tokens) : calques, liens aux propriétés, couleurs et valeurs reliées, rendu des instances. À lancer après chaque refonte d'un composant, avant l'export du JSON avec le plugin Canopée, composants.
---

# Contrôler un composant Figma

Le plugin « Canopée, composants » contrôle le JSON qu'il génère pour chaque composant. Il ne voit ni les instances posées dans le fichier, ni ce qui se perd quand un script copie ou modifie un composant. Ce skill comble ce manque. Il fournit un script toujours identique, qui lit le composant et ses instances sans rien modifier.

Il demande Figma Desktop, avec le plugin Desktop Bridge ouvert dans le fichier, et le serveur MCP Figma Console, qui donne l'outil `figma_execute`. Le fichier reste au premier plan dans Figma pendant le contrôle : en arrière-plan, Figma ralentit le plugin, et le bridge coupe le script au bout de quelques secondes.

## Lancer le contrôle

L'agent IA suit ces étapes, puis rend compte au designer qui l'a lancé.

1. Lire [controle.js](controle.js) et remplacer `SET_ID` par l'id de l'ensemble de variantes, par exemple `41:9085`. Remplacer aussi `PATTERN` par le pattern du composant, d'après le tableau « Les quatre patterns » de la page [Principes d'interaction](../../regles/06-principes-d-interaction.md) : `Fond`, `Contour`, `Hybride` ou `Halo`. Un composant sans état d'interaction prend une chaîne vide. Si le composant n'est pas dans le tableau, demander son pattern au designer.
2. Avant de modifier le composant, lancer le script avec `MODE` à `"releve"`. Le script note les surcharges et les valeurs de propriétés de toutes les instances, dans le stockage local du plugin Desktop Bridge, sans rien écrire dans le fichier. Il range chaque surcharge par le chemin de son calque, qui ne change pas quand une instance passe à une autre variante, et garde sa valeur pour pouvoir la rétablir. Sans relevé, le contrôle ne voit pas les surcharges perdues.
3. Après la modification, lancer le script avec `MODE` à `"controle"`, avec `figma_execute`, sur le fichier où vit le composant, et une durée maximale de 300 000 ms, soit cinq minutes. Le script parcourt les instances de tout le fichier. Il s'arrête de lui-même au bout de quatre minutes, et le résultat signale alors les instances qu'il n'a pas lues. Le résultat donne la date du relevé : un relevé ancien peut signaler une surcharge qu'un designer a retirée depuis.
4. Relancer le script dans un second appel. Si le résultat change entre les deux appels, la modification faite avant le contrôle n'est pas terminée. Le script de modification tourne peut-être encore en arrière-plan, ou une écriture se propage d'une variante aux autres.
5. Corriger chaque défaut, puis relancer le script jusqu'à ce que `defauts` vaille « aucun ». Un défaut peut rester s'il a une raison.
6. Donner au designer le nombre de variantes et d'instances contrôlées, et la raison de chaque défaut laissé.

## Ce que le script signale

Les calques d'un composant imbriqué, comme une icône de Fondations, appartiennent à ce composant. Le script ne contrôle que leurs couleurs, car un composant recolore souvent ses icônes. Un autre défaut à l'intérieur d'un composant imbriqué se trouve en lançant le skill sur ce composant, dans son propre fichier.

Un élément affiché par le navigateur ou le système (native/), comme le curseur ou le calendrier, garde ses couleurs, ses valeurs et sa taille, sans design tokens. Le script ne contrôle rien sur lui, ni sur ses calques.

| Règle | Défaut |
|---|---|
| entete-different | L'en-tête Header Composants, posé au-dessus du composant, n'a pas le même titre que le nom du composant, ou pas la même description. Une description validée se reporte dans les deux. |
| structure-differente | Une variante n'a pas les mêmes calques que la variante de l'autre breakpoint qui a les mêmes valeurs pour les autres propriétés. Le script ne compare que les breakpoints, car un élément purement visuel, ou qui ne s'affiche qu'à l'ouverture, n'existe que dans les variantes concernées, comme le halo de Radio au hover ou la liste de Select en open=true (regles/04-calques.md). Un composant sans propriété breakpoint n'est pas contrôlé par cette règle. Le calque `focus-ring` n'est pas compté. |
| lien-propriete-mort, lien-propriete-absent | Un calque est relié à une propriété qui n'existe plus, ou n'est pas relié alors que le même calque l'est dans d'autres variantes. |
| visibilite-defaut | Un calque relié à un booléen est masqué alors que le booléen vaut true par défaut, ou l'inverse. |
| couleur-brute | Une couleur n'est reliée à aucun token. Les couleurs d'un drapeau de Fondations (flag/) ne sont pas comptées. |
| couleur-de-base-fausse | Une couleur reliée à un token garde en mémoire une valeur différente de celle du token. Figma peut afficher cette ancienne valeur à la place du token. |
| opacite-sur-peinture | Une couleur de token porte une opacité. Les instances la perdent, l'opacité va donc sur le calque. |
| texte-sans-style | Un texte n'a pas de style de texte. |
| espacement-brut, epaisseur-brute | Un espacement d'auto-layout ou une épaisseur de contour n'est relié à aucun token. |
| taille-brute | Une largeur ou une hauteur fixe n'est reliée à aucun token. Ne sont pas comptés : la taille du composant lui-même, les formes, les calques absolus étirés, les textes qui s'adaptent à leur contenu et les calques masqués. |
| taille-verrouillee | Un calque a son ratio verrouillé et une seule de ses dimensions reliée. |
| variable-introuvable | Une couleur est reliée à une variable que Figma ne trouve plus, souvent dans une librairie retirée du fichier. |
| role-incoherent | Le nom d'un calque annonce un rôle qu'il n'a pas : un `mask` qui n'est pas un masque, un `label` qui n'est ni un texte, ni une instance qui en contient un, une `icon` qui n'est pas une instance. |
| nom-par-defaut | Un calque garde un nom donné par Figma ou par un import, comme « Frame 27 » ou « axa_logo_solid_rgb 1 ». |
| groupe-sans-role | Un groupe ou un cadre n'enveloppe qu'un calque, à la même taille, sans fond, contour, effet, opacité ni lien à une propriété. |
| contour-invisible | Un contour intérieur a la couleur du fond de son calque. |
| masque-sans-effet | Un masque n'a aucun calque au-dessus de lui, ou c'est un rectangle sans arrondi qui contient déjà tout ce qu'il masque. |
| calque-toujours-masque | Un calque est masqué dans toutes les variantes, sans booléen pour l'afficher. |
| press-en-trop | Un composant du pattern Contour ou Halo a une variante state=press. |
| disabled-avec-etat | Une variante disabled=true a un autre état que state=default. |
| hover-050 | Une couleur passe à une nuance 050 au hover, alors qu'elle était différente en default. |
| focus-absent, focus-epaisseur | Une variante state=focus n'a aucun contour color/blue/400, ou ce contour ne fait pas 2 px. |
| focus-ecart | Le calque `focus-ring` n'est pas à 2 px du calque qu'il entoure, ou pas à 0 px sur les côtés pour le pattern Hybride. Ce calque est son parent : le composant, ou une partie seulement, comme la piste d'un Switch. |
| instance-sans-master | Un composant imbriqué pointe vers un composant principal qui n'existe plus, souvent une variante supprimée. |
| instance-hors-fondations | Un composant imbriqué vient d'une librairie sans porter un nom d'asset de Fondations : icon/, pictogram/, logo/ ou flag/. |
| instance-texte, instance-visibilite | Une instance affiche un autre texte que sa propriété, ou une visibilité contraire à son booléen. |
| surcharge-perdue | Une surcharge ou une valeur de propriété notée au relevé a disparu d'une instance. L'exemple donne la valeur notée, pour la rétablir. Le résultat compte aussi les instances disparues depuis le relevé. |
| instance-opacite, instance-couleur-texte | Une instance que personne n'a modifiée n'a pas la même opacité, ou la même couleur de texte, que le composant. |

## Le relevé des surcharges

Le script range aussi les surcharges de toutes les instances du fichier.

- **Permises.** Le contenu (texte, valeur de propriété, échange d'icône, photo, largeur ou hauteur qui suit le contenu), la place dans la maquette (remplir le parent, contraintes, interaction de prototype, mode de variable), et la couleur d'un asset de Fondations.
- **Noms de calque.** Un calque renommé dans une instance.
- **Sans effet.** Une surcharge qui garde la valeur du composant. Elle ne change rien au rendu, mais l'instance ne suivra plus ce point si le composant change. Il suffit de la réinitialiser.
- **À vérifier, par famille.** La taille, dont celle d'une icône que le composant tient avec un token, la couleur, le texte, les marges, la visibilité et le reste. Ces surcharges contournent souvent le composant. Chaque famille donne trois exemples, à regarder avant de conclure.

## Les pièges connus

Ces pièges ont été relevés en retravaillant Spinner et Link. Plusieurs produisent une erreur qui ne se voit pas sur le composant, seulement sur ses instances ou ses autres variantes.

- **Une variante copiée par `clone()` perd ses liens aux propriétés.** Il faut les réécrire, puis contrôler les instances.
- **Une opacité posée sur une couleur de token ne passe pas aux instances.** Elle va sur le calque, et la couleur reste à 100 %.
- **Une couleur reliée à un token doit garder la valeur du token comme couleur de base.** Le script lit cette valeur avec `variable.resolveForConsumer(node)`, avant d'écrire la couleur.
- **Des textes reliés à la même propriété texte, avec la même mise en forme, partagent leurs modifications.** Une écriture sur l'un s'applique à tous, dans un script comme dans l'interface. Après chaque écriture, il faut relire chaque variante dans un appel séparé. Un soulignement qui change selon l'état passe par un calque `underline`, plus sûr.
- **Figma annonce une taille fixe pour tout calque masqué.** Un texte masqué qui s'adapte à son contenu semble avoir une largeur et une hauteur fixes. Pour connaître son vrai réglage, il faut l'afficher le temps de le lire.
- **Un calque au ratio verrouillé ne garde qu'une dimension reliée.** Relier la hauteur détache la largeur. Il faut déverrouiller le ratio avec `unlockAspectRatio()`, puis relier les deux.
- **Les appels à la librairie font parfois dépasser la durée maximale de `figma_execute`.** C'est le cas de `importStyleByKeyAsync`, `importVariableByKeyAsync` et `figma.teamLibrary`. Le script continue alors en arrière-plan et réécrit plus tard. Il vaut mieux reprendre le token ou le style sur un autre composant du fichier qui l'utilise déjà.
- **Les polices se chargent avant toute écriture de texte**, avec `figma.loadFontAsync`.
- **La description s'écrit dans `descriptionMarkdown`, le champ que Figma affiche.** Écrire seulement dans `description` ne suffit pas.
- **Un script d'essai supprime tout ce qu'il a créé, données de plugin comprises.**
- **Juste après l'ouverture du bridge, `getInstancesAsync` peut ne rendre qu'une partie des instances.** Dans ce cas, le relevé se relance : le nombre d'instances doit être le même deux fois de suite.

## Ce que le script ne contrôle pas encore

- Les règles propres à chaque pattern d'interaction et leurs exceptions. Exemple : la border d'un champ qui passe à 2 px au hover.
- Le rendu au pixel. Une capture d'écran reste utile en plus du script.
