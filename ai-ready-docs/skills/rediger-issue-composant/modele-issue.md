# Modèle d'issue

L'agent remplace le texte entre chevrons. Il retire une partie sans contenu, avec sa phrase d'introduction, comme « Dépendances : ». Le fichier commence par le titre, le type, les labels et les assignés. Le corps de l'issue, à copier, suit la ligne `---`.

```markdown
Titre : <Nom> <version>
Type : Task
Labels : <theme-client, theme-prospect, et breaking-change si un changement casse l'existant>
Assignés : <développeur référent>, <designer>

---

La [fiche <Nom> <version>](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/<nom>/<nom>.md) décrit <ce que la version apporte, en une phrase>. Le [JSON de la fiche](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/<nom>/<nom>.json) donne les design tokens de chaque variante. <Si une PR ouverte traite déjà une partie du composant : La PR #<numéro> fait déjà <ce qu'elle fait>, cette issue porte sur le reste.>

Le composant évolue sur <nombre> points :
- <Un changement par ligne, en une ou deux phrases, avec la propriété, la valeur ou le design token concerné.>

Ces changements cassent l'existant :
- <Le changement, et ce que les projets devront modifier dans leur code.>

Dépendances :
- Cette issue attend #<numéro>, qui fait évoluer <Composant utilisé>.
- À vérifier après le changement : <composants qui utilisent celui-ci>.

Le composant sera recetté sur ces points :
- les noms des propriétés et des valeurs, d'après le tableau des écarts de la fiche ;
- les valeurs et les design tokens de chaque variante ;
- le comportement et les attributs d'accessibilité décrits dans la fiche ;
- le rendu de chaque variante, comparé à Figma.

@<développeur référent>, pour avis.
```

## Un exemple

L'issue de Divider 1.0.0 date d'avant ce modèle. Il lui manque ce qui casse l'existant, les dépendances et la recette.

```markdown
La [fiche Divider 1.0.0](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/divider/divider.md) prévoit un Divider vertical, que le composant ne propose pas encore. Le [JSON de la fiche](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/divider/divider.json) donne les design tokens de chaque orientation.

Le composant évolue sur trois points :
- Une propriété `orientation`, qui vaut `horizontal` par défaut, ou `vertical`.
- Un Divider vertical porte `aria-orientation="vertical"`. Sans cet attribut, le rôle separator reste horizontal.
- Le trait vertical prend toute la hauteur de son conteneur. Il utilise `--border-width-1` et `--color-gray-200`, comme le trait horizontal.
```
