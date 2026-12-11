# Écarts connus

Dernière vérification : 11/12/26, commit `6b26417ff`.

Ces écarts sont voulus, ou déjà notés dans un point ouvert de la fiche. Les agents ne les signalent pas. Quand une vérification en trouve un nouveau, l'agent ne l'ajoute ici que si le designer confirme qu'il est voulu, avec sa raison. Il retire aussi ceux qui ont disparu.

## Dans Figma

- La hauteur d'un composant, et la largeur donnée à titre d'exemple dans la librairie, ne sont reliées à aucun token. L'équipe design system l'a choisi : dans une maquette, la largeur suit le conteneur du composant. Exemples : la hauteur de 6 px de ProgressBar, la largeur de 720 px du Dialog.
- Dans les variantes ci-dessous, certains calques restent toujours masqués ou toujours affichés. Ils n'y sont donc pas reliés au booléen qui les affiche dans les autres variantes :
  - l'icône, le sous-titre et les trois Button du Dialog en type=confirmation ;
  - left-icon et right-icon du Button en iconOnly=true ;
  - les flèches de la Pagination en breakpoint=0, que le code affiche toujours sur mobile ;
  - le calque `value` des champs, qui affiche le placeholder ou la valeur selon filled.
- Chaque élément existe dans toutes les variantes, masqué là où il ne s'affiche pas, comme le veut la règle des calques. Le panneau de Figma montre donc des champs sans effet, comme la description du Dialog en type=default ou le label du Button en iconOnly=true.
- Dans le Button en iconOnly=true et loading=true, l'icône reste dans un cadre `content` masqué. Ce cadre la garde cachée pendant le chargement, même quand le designer choisit une autre icône.
- Le cadre `heading` du Banner en desktop et le cadre `list` du LevelSelector en stepsCount=1 n'enveloppent qu'un calque. Ils gardent la même structure que les autres variantes.
- Les éléments natifs de DateInput et de Select changent d'un breakpoint à l'autre, car chaque système les dessine à sa façon.
- Le contrôle technique signale l'anneau de focus de _SelectListItem et de _MenuItem, posé sur leur bordure au lieu d'être à 2 px autour. Ce placement suit la règle des surfaces.
- En focus et filled=true, le liseré blanc de _LevelSelectorStep est posé à l'intérieur de la bordure.
- Les anneaux de focus de Button et de _PaginationItem prennent l'arrondi border/radius/full de leur bouton, au lieu de l'arrondi du bouton plus 4 px que demande la règle. Un arrondi full donne le même rendu.
- Les marges de 120 px du Banner en desktop n'ont pas de token. C'est un point ouvert de sa fiche.
- Au press, le trait du _Tab non sélectionné a la couleur de son fond. C'est un point ouvert de la fiche Tabs.
- Les en-têtes de DropdownMenu, Table, TableMobileCard, _LevelSelectorStep, _TableMobileCardRow, _TableHeaderCell, _TableCell et _TableColumn n'ont pas de lien Storybook. L'équipe design system ne les ajoute pas pour l'instant.

## Dans la doc

- Des décisions antérieures au 10/12/26 parlent des « deux thèmes » pour expliquer l'absence de _theme. Elles racontent l'état de l'époque.
- Des fiches renvoient vers des composants qui n'ont pas encore de fiche : FormCard, les templates Heading, FileUpload et Loader, le menu du Header et DataAgent.
- Des décisions antérieures au 10/12/26 disent remplacer « celle du » d'une date où la fiche compte plusieurs décisions.
